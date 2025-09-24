namespace MyServerApp.Models.DTOs
{
    public class ZoneResponseDto : BaseResponseDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty; // Optional if zone type is added later
    }
}
