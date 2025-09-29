using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;

namespace Kviz.Models
{
    public class UserAnswer
    {
        public int Id { get; set; }
        public int UserQuizResultId { get; set; }
        public UserQuizResult UserQuizResult { get; set; }
        public int QuestionId {  get; set; }
        public Question Question { get; set; }
        public string AnswerText { get; set; }  //za fill in blank pitanja
        
        public string SelectedOptionIdsJson { get; set; }

        [NotMapped]
        public List<int> SelectedOptionIds
        {
            get => string.IsNullOrEmpty(SelectedOptionIdsJson)
                ? new List<int>()
                : JsonSerializer.Deserialize<List<int>>(SelectedOptionIdsJson);
            set => SelectedOptionIdsJson = JsonSerializer.Serialize(value);
        }

    }
}
