using Kviz.Data;
using Kviz.DTO;
using Kviz.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using Newtonsoft.Json;


namespace Kviz.Controllers
{
    [ApiController]
    [Route("api/admin/[controller]")]
    [Authorize(Roles = "Admin")] // ← samo admin može pristupiti ovim rutama
    public class AdminQuizzesController : Controller
    {
        private readonly AppDbContext _context;

        public AdminQuizzesController(AppDbContext context)
        {
            _context = context;
        }

        // POST: api/admin/quizzes
        [HttpPost]
        public async Task<IActionResult> CreateQuiz([FromBody] CreateQuizzesDto dto)
        {
            if (dto == null) return BadRequest("Invalid quiz data");

            var quiz = new Quiz
            {
                Title = dto.Title,
                Description = dto.Description,
                Category = dto.Category,
                Difficulty = dto.Difficulty,
                TimeLimit = dto.TimeLimit,
                Questions = dto.Questions.Select(q => new Question
                {
                    Text = q.Text,
                    Type = q.Type switch
                    {
                        "SingleChoice" => QuestionType.SingleChoice,
                        "MultipleChoice" => QuestionType.MultipleChoice,
                        "TrueFalse" => QuestionType.TrueFalse,
                        "FillInBlank" => QuestionType.FillInBlank,
                        _ => QuestionType.SingleChoice
                    },
                    Difficulty = q.Difficulty, // ⬅️ Dodaj ovde

                    AnswerOptions = q.Options.Select(o => new AnswerOption
                    {
                        Text = o.Text,
                        IsCorrect = o.IsCorrect
                    }).ToList()
                }).ToList()
            };

            _context.Quizzes.Add(quiz);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetQuizById), new { id = quiz.Id }, quiz);
        }

        // POST: api/admin/quizzes/{id}/questions
        [HttpPost("{id}/questions")]
        public async Task<IActionResult> AddQuestionsToQuiz(int id, [FromBody] List<QuestionCreateDto> questions)
        {
            var quiz = await _context.Quizzes
                .Include(q => q.Questions)
                .ThenInclude(q => q.AnswerOptions)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null)
                return NotFound("Kviz nije pronađen");

            foreach (var q in questions)
            {
                if (string.IsNullOrWhiteSpace(q.Text) || q.Options == null || q.Options.Count == 0)
                    continue;

                var newQuestion = new Question
                {
                    Text = q.Text,
                    Type = q.Type switch
                    {
                        "SingleChoice" => QuestionType.SingleChoice,
                        "MultipleChoice" => QuestionType.MultipleChoice,
                        "TrueFalse" => QuestionType.TrueFalse,
                        "FillInBlank" => QuestionType.FillInBlank,
                        _ => QuestionType.SingleChoice
                    },
                    Difficulty = q.Difficulty,  // ← ovde

                    AnswerOptions = q.Options
                        .Where(o => !string.IsNullOrWhiteSpace(o.Text))
                        .Select(o => new AnswerOption
                        {
                            Text = o.Text,
                            IsCorrect = o.IsCorrect
                        }).ToList()
                };

                quiz.Questions.Add(newQuestion);
            }

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message, stackTrace = ex.StackTrace });
            }

            var updatedQuiz = await _context.Quizzes
                .Include(q => q.Questions)
                .ThenInclude(q => q.AnswerOptions)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (updatedQuiz == null)
                return NotFound();

            // 👉 Mapiranje u izlazni DTO
            var result = new QuizDto
            {
                Id = updatedQuiz.Id,
                Title = updatedQuiz.Title,
                Description = updatedQuiz.Description,
                Category = updatedQuiz.Category,
                Difficulty = updatedQuiz.Difficulty,
                TimeLimit = updatedQuiz.TimeLimit,
                Questions = updatedQuiz.Questions.Select(q => new QuestionExitDto
                {
                    Id = q.Id,
                    Text = q.Text,
                    Type = q.Type.ToString(),
                    Difficulty = q.Difficulty,

                    Options = q.AnswerOptions.Select(o => new AnswerOptionExitDto
                    {
                        Id = o.Id,
                        Text = o.Text,
                        IsCorrect = o.IsCorrect
                    }).ToList()
                }).ToList()
            };

            return Ok(result);
        }
        // DELETE: api/quiz/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var quiz = await _context.Quizzes.FindAsync(id);
            if (quiz == null)
                return NotFound();

            _context.Quizzes.Remove(quiz);
            await _context.SaveChangesAsync();

            return NoContent();
        }
        // GET: api/admin/AdminQuizzes
        [HttpGet]
        public async Task<IActionResult> GetAllQuizzes()
        {
            var quizzes = await _context.Quizzes
                .Include(q => q.Questions)
                .ThenInclude(q => q.AnswerOptions)
                .ToListAsync();

            // Mapiranje u DTO da frontend dobije samo potrebne podatke
            var result = quizzes.Select(q => new QuizDto
            {
                Id = q.Id,
                Title = q.Title,
                Description = q.Description,
                Category = q.Category,
                Difficulty = q.Difficulty,
                TimeLimit = q.TimeLimit,
                Questions = q.Questions.Select(qq => new QuestionExitDto
                {
                    Id = qq.Id,
                    Text = qq.Text,
                    Type = qq.Type.ToString(),
                    Options = qq.AnswerOptions.Select(o => new AnswerOptionExitDto
                    {
                        Id = o.Id,
                        Text = o.Text,
                        IsCorrect = o.IsCorrect
                    }).ToList()
                }).ToList()
            });

            return Ok(result);
        }


        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateQuiz(int id, [FromBody] UpdateQuizzesDto dto)
        {
            var quiz = await _context.Quizzes
                .Include(q => q.Questions)
                .ThenInclude(q => q.AnswerOptions)
                .FirstOrDefaultAsync(q => q.Id == id);
            //Console.WriteLine($"📥 DTO sa frontenda: {System.Text.Json.JsonSerializer.Serialize(dto)}");
          //  Console.WriteLine($"📌 Quiz iz baze pre update-a: {System.Text.Json.JsonSerializer.Serialize(quiz)}");
            if (quiz == null)
                return NotFound();

            // --- Ažuriraj osnovne podatke kviza ---
            quiz.Title = dto.Title;
            quiz.Description = dto.Description;
            quiz.Category = dto.Category;
            quiz.Difficulty = dto.Difficulty;
            quiz.TimeLimit = dto.TimeLimit;

            // --- Helper za mapiranje tipa pitanja ---
            QuestionType MapType(string type) =>
                type switch
                {
                    "SingleChoice" => QuestionType.SingleChoice,
                    "MultipleChoice" => QuestionType.MultipleChoice,
                    "TrueFalse" => QuestionType.TrueFalse,
                    "FillInBlank" => QuestionType.FillInBlank,
                    _ => QuestionType.SingleChoice
                };

            var dtoQuestionIds = dto.Questions.Select(q => q.Id).ToList();
            var questionsToRemove = quiz.Questions.Where(q => !dtoQuestionIds.Contains(q.Id)).ToList();
            _context.Questions.RemoveRange(questionsToRemove);

            // --- Obradi svako pitanje iz DTO ---
            foreach (var qDto in dto.Questions)
            {
                Console.WriteLine("Received question DTO:");
                Console.WriteLine(Newtonsoft.Json.JsonConvert.SerializeObject(qDto, Newtonsoft.Json.Formatting.Indented));

                var question = quiz.Questions.FirstOrDefault(x => x.Id == qDto.Id);

                if (question == null)
                {
                    // Novo pitanje
                    question = new Question
                    {
                        Text = qDto.Text,
                        Type = MapType(qDto.Type),
                        Difficulty = qDto.Difficulty,
                        AnswerOptions = qDto.Options.Select(o => new AnswerOption
                        {
                            Text = o.Text,
                            IsCorrect = o.IsCorrect
                        }).ToList()
                    };
                    quiz.Questions.Add(question);
                }
                else
                {
                    // Update postojećeg pitanja
                    question.Text = qDto.Text;
                    question.Type = MapType(qDto.Type);
                    question.Difficulty = qDto.Difficulty;

                    Console.WriteLine("🔹 Postojeće opcije pre update-a:");
                    foreach (var o in question.AnswerOptions)
                        Console.WriteLine($"Id: {o.Id}, Text: {o.Text}, IsCorrect: {o.IsCorrect}");

                    Console.WriteLine("🔹 Opcije iz DTO:");
                    foreach (var o in qDto.Options)
                        Console.WriteLine($"Id: {o.Id}, Text: {o.Text}, IsCorrect: {o.IsCorrect}");

                    // --- Obrisi opcije koje više nisu u DTO ---
                    var dtoOptionIds = qDto.Options.Where(o => o.Id != 0).Select(o => o.Id).ToList();
                    var optionsToRemove = question.AnswerOptions
                        .Where(o => !dtoOptionIds.Contains(o.Id))
                        .ToList();
                    _context.AnswerOptions.RemoveRange(optionsToRemove);

                    foreach (var optDto in qDto.Options)
                    {
                        if (optDto.Id == 0)
                        {
                            // nova opcija
                            question.AnswerOptions.Add(new AnswerOption
                            {
                                Text = optDto.Text,
                                IsCorrect = optDto.IsCorrect
                            });
                        }
                        else
                        {
                            var opt = question.AnswerOptions.FirstOrDefault(o => o.Id == optDto.Id);
                            if (opt != null)
                            {
                                // update postojeće opcije
                                opt.Text = optDto.Text;
                                opt.IsCorrect = optDto.IsCorrect;
                            }
                        }
                    }
                }
            }

            // Ne brišemo pitanja koja nisu u DTO – ostaju dok korisnik ne klikne dugme "Obriši"
            // Ne brišemo opcije koje nisu u DTO – samo update/dodavanje

            await _context.SaveChangesAsync();

            return Ok("Kviz uspešno ažuriran.");
        }
        // GET: api/admin/quizzes/{id

        [HttpGet("{id}")]
        public async Task<IActionResult> GetQuizById(int id)
        {
            var quiz = await _context.Quizzes
                .Include(q => q.Questions)
                .ThenInclude(q => q.AnswerOptions)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null) return NotFound();

            var dto = new QuizDto
            {
                Id = quiz.Id,
                Title = quiz.Title,
                Description = quiz.Description,
                Category = quiz.Category,
                Difficulty = quiz.Difficulty,
                TimeLimit = quiz.TimeLimit,
                Questions = quiz.Questions.Select(q => new QuestionExitDto
                {
                    Id = q.Id,
                    Text = q.Text,
                    Type = q.Type.ToString(),  // ✅ enum → string
                    Difficulty = q.Difficulty,
                    Options = q.AnswerOptions.Select(o => new AnswerOptionExitDto
                    {
                        Id = o.Id,
                        Text = o.Text,
                        IsCorrect = o.IsCorrect
                    }).ToList(),
                    CorrectAnswer = q.Type switch
                    {
                        QuestionType.SingleChoice => q.AnswerOptions
                            .FirstOrDefault(o => o.IsCorrect)?.Id,
                        QuestionType.MultipleChoice => q.AnswerOptions
                            .Where(o => o.IsCorrect).Select(o => o.Id).ToList(),
                        QuestionType.TrueFalse => q.AnswerOptions
                            .FirstOrDefault(o => o.IsCorrect)?.Id,
                        QuestionType.FillInBlank => q.AnswerOptions
                            .FirstOrDefault()?.Text,
                        _ => null
                    }
                }).ToList()
            };
            Console.WriteLine("📤 Slanje kviza ka frontendu:");
            Console.WriteLine(Newtonsoft.Json.JsonConvert.SerializeObject(dto, Newtonsoft.Json.Formatting.Indented));

            return Ok(dto);
        }
        // GET: api/admin/results
        [HttpGet("results")]
        public async Task<IActionResult> GetAllResults()
        {
            var results = await _context.UserQuizResults
                .Include(uqr => uqr.User)
                .Include(uqr => uqr.Quiz)
                .OrderByDescending(r => r.ScorePercent)
                .ThenBy(r => r.DateTaken)
                .Select(r => new AdminQuizResultDto
                {
                    UserId = r.UserId,
                    Username = r.User.Username,
                    QuizId = r.QuizId,
                    QuizName = r.Quiz.Title,
                    DateTaken = r.DateTaken,
                    TotalQuestions = r.TotalQuestions,
                    CorrectAnswers = r.CorrectAnswers,
                    ScorePercent = r.ScorePercent,
                    Duration = r.Duration.TotalMilliseconds
                })
                .ToListAsync();

            return Ok(results);
        }
    }
}
