namespace Kviz.Models
{
    public class Question
    {
        //pitanje unutar kviza
        public int Id { get; set; }
        public int QuizId { get; set; }
        public Quiz Quiz { get; set; }
        public string Text {  get; set; }
        public QuestionType Type { get; set; }
        public string Difficulty { get; set; } // Easy, Medium, Hard

        public ICollection<AnswerOption>AnswerOptions { get; set; }

        public Question() { AnswerOptions = new List<AnswerOption>(); }

    }
}
