namespace Kviz.DTO
{
    public class QuizDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public string Category { get; set; }
        public string Difficulty { get; set; }
        public int TimeLimit { get; set; }
        public List<QuestionExitDto> Questions { get; set; } = new();
    }

    public class QuestionExitDto
    {
        public int Id { get; set; }
        public string Text { get; set; }
        public string Type { get; set; }
        public string Difficulty { get; set; }  // ⬅️ Dodaj ovde
        public object CorrectAnswer { get; set; }   // ⬅️ dodaj ovo

        public List<AnswerOptionExitDto> Options { get; set; } = new();
    }

    public class AnswerOptionExitDto
    {
        public int Id { get; set; }
        public string Text { get; set; }
        public bool IsCorrect { get; set; }
    }
}
