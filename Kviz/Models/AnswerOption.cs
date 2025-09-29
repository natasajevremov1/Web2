namespace Kviz.Models
{
    public class AnswerOption
    {
        //opcija odgovora za pitanje
        public int Id {  get; set; }
        public int QuestionId { get; set; }
        public Question Question { get; set; }
        public string Text {  get; set; }
        public bool IsCorrect { get; set; }

    }
}
