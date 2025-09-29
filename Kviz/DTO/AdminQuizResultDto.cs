namespace Kviz.DTO
{
    public class AdminQuizResultDto
    {
        public int UserId { get; set; }
        public string Username { get; set; } = "";
        public int QuizId { get; set; }
        public string QuizName { get; set; } = "";
        public DateTime DateTaken { get; set; }
        public int TotalQuestions { get; set; }
        public int CorrectAnswers { get; set; }
        public double ScorePercent { get; set; }
        public double Duration { get; set; } // umesto TimeSpan

    }

}
