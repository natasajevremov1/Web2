namespace Kviz.Models
{
    public class Quiz
    {
        //kviz koji se sastoji od pitanja
        public int Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public string Category { get; set; }
        public string Difficulty { get; set; }
        public int TimeLimit { get; set; }


        public ICollection<Question> Questions {get;set;}
        public Quiz() { Questions = new List<Question>(); }

    }
}
