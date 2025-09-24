namespace MyServerApp.Models.DTOs
{
    public class UserResponseDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public UserType Type { get; set; }
        public string TypeName => Type.ToString();
        public DateTime created_at { get; set; }
        public DateTime updated_at { get; set; }
    }
}
