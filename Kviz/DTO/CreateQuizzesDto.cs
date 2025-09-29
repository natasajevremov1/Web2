namespace Kviz.DTO
{
    public class CreateQuizzesDto
    {
        public string Title { get; set; }
        public string Description { get; set; }
        public string Category { get; set; }
        public string Difficulty { get; set; }
        public int TimeLimit { get; set; }
        public List<QuestionCreateDto> Questions { get; set; } = new();
    }

    public class QuestionCreateDto
    {
        
        public string Text { get; set; }
        public string Type { get; set; } // "SingleChoice", "MultipleChoice", "TrueFalse", "FillInBlank"
        public string Difficulty { get; set; } // "Easy", "Medium", "Hard"

        public List<AnswerOptionCreateDto> Options { get; set; } = new();
    }

    public class AnswerOptionCreateDto
    {

        public string Text { get; set; }
        public bool IsCorrect { get; set; }
    }
}



