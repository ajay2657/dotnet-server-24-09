namespace MyServerApp.Models.DTOs
{
    public class UpdateLogsDto
    {
        public int? AssetId { get; set; }
        public int? UserId { get; set; }
        public int? ZoneId { get; set; }
        public string? Action { get; set; }
        public string? Details { get; set; }
    }
}
