namespace Kviz.DTO
{
    // DTO za prikaz liste mojih rezultata
    public class UserQuizSummaryDto
    {
        public int Id { get; set; }              // <-- dodaj ovo
        public int QuizId { get; set; }
        public string QuizTitle { get; set; }
        public DateTime DateTaken { get; set; }
        public double ScorePercent { get; set; }
        public int CorrectAnswers { get; set; }
        public int TotalQuestions { get; set; }
        public double Duration { get; set; }  // <--- dodaj ovo
    }

    // DTO za detalje jednog rezultata
    public class UserQuizDetailDto
    {
        public int QuizId { get; set; }
        public string QuizTitle { get; set; }
        public DateTime DateTaken { get; set; }
        public double ScorePercent { get; set; }
        public double Duration { get; set; }
        public List<UserQuestionAnswerDto> Questions { get; set; }
    }

    public class UserQuestionAnswerDto
    {
        public int QuestionId { get; set; }
        public string QuestionText { get; set; }
        public string QuestionType { get; set; }
        public string UserAnswerText { get; set; }
        public List<int> SelectedOptionIds { get; set; }
        public List<string> CorrectAnswersText { get; set; }
    }

    // DTO za rang listu
    public class QuizLeaderboardDto
    {
        public int QuizId { get; set; }
        public string QuizTitle { get; set; }
        public List<LeaderboardEntryDto> TopResults { get; set; }
    }

    public class LeaderboardEntryDto
    {
        public int UserId { get; set; }
        public string Username { get; set; }
        public double ScorePercent { get; set; }
        public DateTime DateTaken { get; set; }
        public int Rank { get; set; }
    }
}
