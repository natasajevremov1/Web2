using Microsoft.AspNetCore.Mvc;
using Kviz.Data;
using Kviz.DTO;
using Kviz.Models;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace Kviz.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QuizzesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public QuizzesController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/quizzes
        [HttpGet]
        public async Task<IActionResult> GetQuizzes([FromQuery] string? category, [FromQuery] string? difficulty, [FromQuery] string? search)
        {
            var query = _context.Quizzes.Include(q => q.Questions).AsQueryable();

            if (!string.IsNullOrEmpty(category))
                query = query.Where(q => q.Category == category);

            if (!string.IsNullOrEmpty(difficulty))
                query = query.Where(q => q.Difficulty == difficulty);

            if (!string.IsNullOrEmpty(search))
                query = query.Where(q => q.Title.Contains(search));

            var quizzes = await query
                .Select(q => new QuizListDto
                {
                    Id = q.Id,
                    Title = q.Title,
                    Description = q.Description,
                    Category = q.Category,
                    Difficulty = q.Difficulty,
                    TimeLimit = q.TimeLimit,
                    QuestionCount = q.Questions.Count
                }).ToListAsync();

            return Ok(quizzes);
        }

        // GET: api/quizzes/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetQuizDetail(int id)
        {
            var quiz = await _context.Quizzes
                .Include(q => q.Questions)
                    .ThenInclude(q => q.AnswerOptions)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null) return NotFound();

            var dto = new QuizDetailDto
            {
                Id = quiz.Id,
                Title = quiz.Title,
                Description = quiz.Description,
                TimeLimit = quiz.TimeLimit,
                Questions = quiz.Questions.Select(q => new QuestionDto
                {
                    Id = q.Id,
                    Text = q.Text,
                    Type = q.Type switch
                    {
                        QuestionType.SingleChoice => "SingleChoice",
                        QuestionType.MultipleChoice => "MultipleChoice",
                        QuestionType.TrueFalse => "TrueFalse",
                        QuestionType.FillInBlank => "FillInBlank",
                        _ => "FillInBlank"
                    },
                    Options = q.AnswerOptions.Select(o => new AnswerOptionDto
                    {
                        Id = o.Id,
                        Text = o.Text
                    }).ToList(),
                    // Opcionalno za pregled rezultata
                    CorrectAnswer = q.Type switch
                    {
                        QuestionType.SingleChoice or QuestionType.TrueFalse => q.AnswerOptions.FirstOrDefault(o => o.IsCorrect)?.Id,
                        QuestionType.MultipleChoice => q.AnswerOptions.Where(o => o.IsCorrect).Select(o => o.Id).ToList(),
                        QuestionType.FillInBlank => q.AnswerOptions.FirstOrDefault()?.Text,
                        _ => null
                    }
                }).ToList()
            };

            return Ok(dto);
        }
        [HttpPost("{id}/submit")]
        public async Task<IActionResult> SubmitQuiz(int id, [FromBody] SubmitQuizDto submitDto)
        {
            var quiz = await _context.Quizzes
                .Include(q => q.Questions)
                    .ThenInclude(q => q.AnswerOptions)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null) return NotFound();

            int correctCount = 0;
            var userAnswersDict = new Dictionary<int, object>();
            var correctAnswersDict = new Dictionary<int, object>();

            Console.WriteLine("📥 Payload sa frontenda (Answers):");
            foreach (var kv in submitDto.Answers)
            {
                Console.WriteLine($"QuestionId: {kv.Key}, Answer: {kv.Value}");
            }

            foreach (var question in quiz.Questions)
            {
                // ✅ Šta se očekuje kao tačan odgovor
                object correctAns = question.Type switch
                {
                    QuestionType.SingleChoice or QuestionType.TrueFalse => question.AnswerOptions.FirstOrDefault(o => o.IsCorrect)?.Id,
                    QuestionType.MultipleChoice => question.AnswerOptions.Where(o => o.IsCorrect).Select(o => o.Id).ToList(),
                    QuestionType.FillInBlank => question.AnswerOptions.FirstOrDefault()?.Text,
                    _ => null
                };
                correctAnswersDict[question.Id] = correctAns;

                Console.WriteLine($"🔹 QuestionId: {question.Id}, Type: {question.Type}, ExpectedAnswer: {JsonSerializer.Serialize(correctAns)}");

                // --- DEBUG: Ispis opcija za SingleChoice i TrueFalse ---
                if (question.Type == QuestionType.SingleChoice || question.Type == QuestionType.TrueFalse)
                {
                    Console.WriteLine("   Opcije:");
                    foreach (var opt in question.AnswerOptions)
                    {
                        Console.WriteLine($"      Id: {opt.Id}, Text: '{opt.Text}', IsCorrect: {opt.IsCorrect}");
                    }
                }

                // --- DEBUG: Ispis opcija za MultipleChoice ---
                if (question.Type == QuestionType.MultipleChoice)
                {
                    Console.WriteLine("   Opcije (MultipleChoice):");
                    foreach (var opt in question.AnswerOptions)
                    {
                        Console.WriteLine($"      Id: {opt.Id}, Text: '{opt.Text}', IsCorrect: {opt.IsCorrect}");
                    }
                }

                if (!submitDto.Answers.TryGetValue(question.Id, out var userAnswer))
                {
                    Console.WriteLine($"⚠️ QuestionId: {question.Id} nema odgovora od korisnika.");
                    continue;
                }

                userAnswersDict[question.Id] = userAnswer;
                bool correct = false;

                switch (question.Type)
                {
                    case QuestionType.SingleChoice:
                        if (int.TryParse(userAnswer.ToString(), out var selectedId))
                            correct = question.AnswerOptions.Any(o => o.IsCorrect && o.Id == selectedId);
                        Console.WriteLine($"   📌 User selected ID: {userAnswer}, Correct: {correct}");
                        break;

                    case QuestionType.MultipleChoice:
                        var selectedIds = JsonSerializer.Deserialize<List<int>>(userAnswer.ToString());
                        var correctIds = question.AnswerOptions.Where(o => o.IsCorrect).Select(o => o.Id).ToList();
                        if (selectedIds != null &&
                            selectedIds.Count == correctIds.Count &&
                            !selectedIds.Except(correctIds).Any())
                            correct = true;
                        Console.WriteLine($"   📌 User selected IDs: {JsonSerializer.Serialize(selectedIds)}, Correct: {correct}");
                        break;

                    case QuestionType.TrueFalse:
                        if (int.TryParse(userAnswer.ToString(), out var tfId))
                            correct = question.AnswerOptions.Any(o => o.IsCorrect && o.Id == tfId);
                        Console.WriteLine($"   📌 User selected ID: {userAnswer}, Correct: {correct}");
                        break;

                    case QuestionType.FillInBlank:
                        string userText = userAnswer is JsonElement je && je.ValueKind == JsonValueKind.String
                            ? je.GetString()!
                            : userAnswer?.ToString() ?? "";

                        var correctText = question.AnswerOptions.FirstOrDefault()?.Text?.Trim() ?? "";
                        if (userText.Trim().Equals(correctText, StringComparison.OrdinalIgnoreCase))
                            correct = true;

                        Console.WriteLine($"✏️ QuestionId: {question.Id}, UserText: '{userText}', ExpectedText: '{correctText}', Correct: {correct}");
                        break;
                }

                if (correct) correctCount++;
            }

            double percentage = quiz.Questions.Count > 0
                ? Math.Round((double)correctCount / quiz.Questions.Count * 100, 2)
                : 0;

            var userIdClaim = User.FindFirst("id")?.Value;
            if (string.IsNullOrEmpty(userIdClaim))
                return Unauthorized(new { message = "Nema korisničkog ID-a u tokenu." });

            var userId = int.Parse(userIdClaim);

            var quizStartTime = submitDto.StartTime;
            var duration = DateTime.UtcNow - quizStartTime;

            var userResult = new UserQuizResult
            {
                UserId = userId,
                QuizId = quiz.Id,
                DateTaken = DateTime.UtcNow,
                TotalQuestions = quiz.Questions.Count,
                CorrectAnswers = correctCount,
                ScorePercent = percentage,
                Duration = duration
            };

            _context.UserQuizResults.Add(userResult);
            await _context.SaveChangesAsync();

            foreach (var question in quiz.Questions)
            {
                if (!submitDto.Answers.TryGetValue(question.Id, out var userAnswer)) continue;

                var userAnswerEntry = new UserAnswer
                {
                    UserQuizResultId = userResult.Id,
                    QuestionId = question.Id,
                    AnswerText = "",
                    SelectedOptionIds = new List<int>()
                };

                switch (question.Type)
                {
                    case QuestionType.SingleChoice:
                    case QuestionType.TrueFalse:
                        if (int.TryParse(userAnswer.ToString(), out var selectedId))
                        {
                            userAnswerEntry.SelectedOptionIds = new List<int> { selectedId };
                            userAnswerEntry.AnswerText = question.AnswerOptions.FirstOrDefault(o => o.Id == selectedId)?.Text ?? "";
                        }
                        else
                        {
                            userAnswerEntry.AnswerText = userAnswer?.ToString() ?? "";
                        }
                        break;

                    case QuestionType.MultipleChoice:
                        var selectedIds = JsonSerializer.Deserialize<List<int>>(userAnswer.ToString()) ?? new List<int>();
                        userAnswerEntry.SelectedOptionIds = selectedIds;
                        userAnswerEntry.AnswerText = string.Join(", ",
                            question.AnswerOptions
                                    .Where(o => selectedIds.Contains(o.Id))
                                    .Select(o => o.Text ?? ""));
                        break;

                    case QuestionType.FillInBlank:
                        userAnswerEntry.AnswerText = userAnswer is JsonElement je && je.ValueKind == JsonValueKind.String
                            ? je.GetString() ?? ""
                            : userAnswer?.ToString() ?? "";
                        break;
                }

                _context.UserAnswers.Add(userAnswerEntry);
            }

            await _context.SaveChangesAsync();

            return Ok(new QuizResultDto
            {
                Correct = correctCount,
                Percentage = percentage,
                Duration = duration.TotalMilliseconds,
                UserAnswers = userAnswersDict,
                CorrectAnswers = correctAnswersDict
            });
        }

    }
}
