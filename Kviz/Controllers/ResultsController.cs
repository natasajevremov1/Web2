using Kviz.DTO;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Kviz.Data;

namespace Kviz.Controllers
{
    [Route("api/[controller]")]
    [ApiController]

    public class ResultsController : Controller
    {
        private readonly AppDbContext _context;

        public ResultsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("my-results")]
        public async Task<IActionResult> GetMyResults()
        {
            var userIdClaim = User.FindFirst("id")?.Value;
            if (string.IsNullOrEmpty(userIdClaim))
                return Unauthorized();
            int userId = int.Parse(userIdClaim);

            var results = await _context.UserQuizResults
                .Include(r => r.Quiz)
                .Where(r => r.UserId == userId)
                .OrderByDescending(r => r.DateTaken)
                .Select(r => new UserQuizSummaryDto
                {
                    Id = r.Id,
                    QuizId = r.QuizId,
                    QuizTitle = r.Quiz.Title,
                    DateTaken = r.DateTaken,
                    TotalQuestions = r.TotalQuestions,
                    CorrectAnswers = r.CorrectAnswers,
                    ScorePercent = r.ScorePercent,
                    Duration = r.Duration.TotalMilliseconds   // <--- 

                }).ToListAsync();

            return Ok(results);
        }

        [HttpGet("my-results/{resultId}")]
        public async Task<IActionResult> GetMyResultDetail(int resultId)
        {
            var userIdClaim = User.FindFirst("id")?.Value;
            if (string.IsNullOrEmpty(userIdClaim))
                return Unauthorized();

            int userId = int.Parse(userIdClaim);

            var result = await _context.UserQuizResults
                .Include(r => r.Quiz)
                .Include(r => r.UserAnswers)
                    .ThenInclude(ua => ua.Question)
                        .ThenInclude(q => q.AnswerOptions)
                .FirstOrDefaultAsync(r => r.Id == resultId && r.UserId == userId);

            if (result == null) return NotFound();

            var dto = new UserQuizDetailDto
            {
                QuizId = result.QuizId,
                QuizTitle = result.Quiz.Title,
                DateTaken = result.DateTaken,
                Duration = result.Duration.TotalMilliseconds,
                ScorePercent = result.ScorePercent,
                Questions = result.UserAnswers.Select(ua => new UserQuestionAnswerDto
                {
                    QuestionId = ua.QuestionId,
                    QuestionText = ua.Question.Text,
                    QuestionType = ua.Question.Type.ToString(),
                    UserAnswerText = ua.AnswerText,
                    SelectedOptionIds = ua.SelectedOptionIds,
                    CorrectAnswersText = ua.Question.AnswerOptions
                                                .Where(a => a.IsCorrect)
                                                .Select(a => a.Text)
                                                .ToList()
                }).ToList()
            };

            return Ok(dto);
        }

        [HttpGet("{quizId}/leaderboard")]
        public async Task<IActionResult> GetQuizLeaderboard(int quizId, [FromQuery] string? period)
        {
            var query = _context.UserQuizResults
                .Include(r => r.User)
                .Where(r => r.QuizId == quizId);

            // Filter po vremenskom periodu
            if (!string.IsNullOrEmpty(period))
            {
                DateTime startDate = period.ToLower() switch
                {
                    "nedeljno" => DateTime.UtcNow.AddDays(-7),
                    "mesecno" => DateTime.UtcNow.AddMonths(-1),
                    _ => DateTime.MinValue
                };
                query = query.Where(r => r.DateTaken >= startDate);
            }

            var results = await query
                .OrderByDescending(r => r.ScorePercent)
                .ThenBy(r => r.DateTaken)
                .ToListAsync();

            var leaderboard = results.Select((r, index) => new LeaderboardEntryDto
            {
                UserId = r.UserId,
                Username = r.User.Username,
                ScorePercent = r.ScorePercent,
                DateTaken = r.DateTaken,
                Rank = index + 1
            }).ToList();

            var quizTitle = await _context.Quizzes
                .Where(q => q.Id == quizId)
                .Select(q => q.Title)
                .FirstOrDefaultAsync();

            return Ok(new QuizLeaderboardDto
            {
                QuizId = quizId,
                QuizTitle = quizTitle ?? "",
                TopResults = leaderboard
            });
        }

        // GET: api/results/global-leaderboard?quizId=1&period=weekly
        [HttpGet("global-leaderboard")]
        public async Task<IActionResult> GetGlobalLeaderboard([FromQuery] int? quizId, [FromQuery] string? period)
        {
            Console.WriteLine($"API call: quizId={quizId}, period={period}");

            var query = _context.UserQuizResults
                                .Include(r => r.User)
                                .Include(r => r.Quiz)
                                .AsQueryable();

            if (quizId.HasValue)
                query = query.Where(r => r.QuizId == quizId.Value);

            if (!string.IsNullOrEmpty(period))
            {
                DateTime startDate = period.ToLower() switch
                {
                    "weekly" => DateTime.UtcNow.AddDays(-7),
                    "monthly" => DateTime.UtcNow.AddMonths(-1),
                    _ => DateTime.MinValue
                };
                query = query.Where(r => r.DateTaken >= startDate);
            }

            // Rangiranje: prvo po procentu, zatim po datumu (brže vreme = bolji rezultat)
            var results = await query
                .OrderByDescending(r => r.ScorePercent)
                .ThenBy(r => r.DateTaken)
                .ToListAsync();

            Console.WriteLine($"Results count: {results.Count}");
            foreach (var r in results)
            {
                Console.WriteLine($"User: {r.User.Username}, Quiz: {r.Quiz.Title}, Score: {r.ScorePercent}, Date: {r.DateTaken}");
            }

            // Mapiranje i dodavanje pozicije
            var leaderboard = results.Select((r, index) => new LeaderboardEntryDto
            {
                UserId = r.UserId,
                Username = r.User.Username,
                ScorePercent = r.ScorePercent,
                DateTaken = r.DateTaken,
                Rank = index + 1
            }).ToList();

            return Ok(new QuizLeaderboardDto
            {
                QuizId = quizId ?? 0,
                QuizTitle = quizId.HasValue
                                ? await _context.Quizzes
                                        .Where(q => q.Id == quizId.Value)
                                        .Select(q => q.Title)
                                        .FirstOrDefaultAsync() ?? ""
                                : "All Quizzes",
                TopResults = leaderboard
            });
        }

    }
}
