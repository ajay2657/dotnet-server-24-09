namespace MyServerApp.Models.DTOs
{
    public class CreateLogsDto
    {
        public int? AssetId { get; set; }        // Nullable - for non-asset related logs
        public int UserId { get; set; }          // User who performed the action
        public int? ZoneId { get; set; }         // Nullable - for non-zone related logs  
        public string Action { get; set; } = string.Empty;     // Action type (ASSET_MOVED, USER_LOGIN, etc.)
        public string Details { get; set; } = string.Empty;    // Detailed description of the action
    }
}
