namespace MyServerApp.Models.DTOs
{
    public class LogsResponseDto
    {
        public int LogId { get; set; }
        public int? AssetId { get; set; }        // Nullable
        public int UserId { get; set; }          // User who performed the action
        public int? ZoneId { get; set; }         // Nullable
        public string Action { get; set; } = string.Empty;
        public string Details { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
