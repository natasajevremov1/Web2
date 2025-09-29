using Kviz.Models;

namespace Kviz.DTO
{
    public class QuizListDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public string Category { get; set; }
        public string Difficulty { get; set; }
        public int TimeLimit { get; set; }
        public int QuestionCount { get; set; }
    }

    public class QuestionDto
    {
        public int Id { get; set; }
        public string Text { get; set; }
        public string Type { get; set; }
        public List<AnswerOptionDto> Options { get; set; } = new List<AnswerOptionDto>();
        public object CorrectAnswer { get; set; }
    }

    public class AnswerOptionDto
    {
        public int Id { get; set; }
        public string Text { get; set; }
    }

    public class SubmitQuizDto
    {
        public Dictionary<int, object> Answers { get; set; } = new();
        // key = QuestionId, value = string (FillInBlank) ili List<int> (MultipleChoice) ili int (SingleChoice)

        // ✅ Dodato da backend zna kada je kviz počeo
        public DateTime StartTime { get; set; }
    }

    public class QuizResultDto
    {
        public int Correct { get; set; }
        public double Percentage { get; set; }
        public Dictionary<int, object> UserAnswers { get; set; } = new();
        public Dictionary<int, object> CorrectAnswers { get; set; } = new();

        // ✅ Dodato da frontend dobije trajanje kviza
        public double Duration { get; set; } // u milisekundama
    }

    public class QuizDetailDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public int TimeLimit { get; set; }
        public List<QuestionDto> Questions { get; set; } = new List<QuestionDto>();
    }
}

public class AnswerValueDto
{
    public List<int> Ids { get; set; } = new();
    public string Text { get; set; } = "";
}
