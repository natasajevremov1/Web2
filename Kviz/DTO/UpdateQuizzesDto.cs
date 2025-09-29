namespace Kviz.DTO
{
    public class UpdateQuizzesDto
    {
        public int Id { get; set; }  // Id kviza
        public string Title { get; set; }
        public string Description { get; set; }
        public string Category { get; set; }
        public string Difficulty { get; set; }
        public int TimeLimit { get; set; }
        public List<QuestionUpdateDto> Questions { get; set; } = new();
    }

    public class QuestionUpdateDto
    {
        public int Id { get; set; } // ako je 0 -> novo pitanje
        public string Text { get; set; }
        public string Type { get; set; }
        public string Difficulty { get; set; }  // ⬅️ Dodaj ovde

        public List<AnswerOptionUpdateDto> Options { get; set; } = new();
    }

    public class AnswerOptionUpdateDto
    {
        public int Id { get; set; } // ako je 0 -> nova opcija
        public string Text { get; set; }
        public bool IsCorrect { get; set; }
    }
}
