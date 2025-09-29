namespace Kviz.Models
{
    public class UserQuizResult
    {

        public int Id { get; set; }
        public int UserId { get; set; }
        public User User { get; set; }
        public int QuizId { get; set; }
        public Quiz Quiz { get; set; }  
        public DateTime DateTaken { get; set; }
        public int TotalQuestions { get; set; }
        public int CorrectAnswers { get; set; }
        public double ScorePercent { get; set; }
        public TimeSpan Duration { get; set; }


        // Možeš dodati kolekciju odgovora korisnika na pitanja ako želiš detaljnije rezultate
        public ICollection<UserAnswer> UserAnswers { get; set; }
        public UserQuizResult()
        {
            UserAnswers = new List<UserAnswer>();
        }
    }
}
