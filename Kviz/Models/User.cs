namespace Kviz.Models
{
    public class User
    {
        //user ili admin
        public int Id { get; set; }
        public string Username {  get; set; }
        public string Email {  get; set; }
        public string PasswordHash {  get; set; } //hesirati pomocu bCrypt
        public string Role {  get; set; } //user ili admin
        public string? ProfileImage { get; set; } // dodaj "?" da bude nullable


        public ICollection<UserQuizResult> QuizResults { get; set; }

        public User()
        {
            QuizResults = new List<UserQuizResult>();
        }
    }
}
