namespace Kviz.DTO
{
    public class LoginResponseDto
    {
        public int Id { get; set; }        // 👈 dodato
        public string Token { get; set; }
        public string Username { get; set; }
        public string Role { get; set; }
    }
}
