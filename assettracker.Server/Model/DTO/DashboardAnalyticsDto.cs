namespace MyServerApp.Models.DTOs
{
    public class DashboardAnalyticsDto
    {
        public AssetAnalyticsDto Assets { get; set; } = new();
        public ZoneAnalyticsDto Zones { get; set; } = new();
        public AlertAnalyticsDto Alerts { get; set; } = new();
        public UserAnalyticsDto Users { get; set; } = new();
        public List<AssetsByZoneDto> AssetsByZone { get; set; } = new();
        public List<RecentActivityDto> RecentActivity { get; set; } = new();
    }

    public class AssetAnalyticsDto
    {
        public int TotalAssets { get; set; }
        public int AssetsInRestrictedZones { get; set; }
        public int AssetsInUnrestrictedZones { get; set; }
        public List<AssetByTypeDto> AssetsByType { get; set; } = new();
        public int AssetsWithPermissions { get; set; }
        public int AssetsWithoutPermissions { get; set; }
    }

    public class ZoneAnalyticsDto
    {
        public int TotalZones { get; set; }
        public int RestrictedZones { get; set; }
        public int UnrestrictedZones { get; set; }
        public int EmptyZones { get; set; }
    }

    public class AlertAnalyticsDto
    {
        public int TotalAlerts { get; set; }
        public int ActiveAlerts { get; set; }
        public int HighSeverityAlerts { get; set; }
        public int MediumSeverityAlerts { get; set; }
        public int LowSeverityAlerts { get; set; }
        public int UnreadAlerts { get; set; }
        public List<AlertsByZoneDto> AlertsByZone { get; set; } = new();
    }

    public class UserAnalyticsDto
    {
        public int TotalUsers { get; set; }
        public int Supervisors { get; set; }
        public int Workers { get; set; }
        public int ActiveUsers { get; set; }
        public int UsersWithPermissions { get; set; }
    }

    public class AssetsByZoneDto
    {
        public int ZoneId { get; set; }
        public string ZoneName { get; set; } = string.Empty;
        public string ZoneType { get; set; } = string.Empty;
        public int AssetCount { get; set; }
        public double Percentage { get; set; }
    }

    public class AssetByTypeDto
    {
        public string Type { get; set; } = string.Empty;
        public int Count { get; set; }
        public double Percentage { get; set; }
    }

    public class AlertsByZoneDto
    {
        public int ZoneId { get; set; }
        public string ZoneName { get; set; } = string.Empty;
        public int AlertCount { get; set; }
    }

    public class RecentActivityDto
    {
        public int LogId { get; set; }
        public string Action { get; set; } = string.Empty;
        public string Details { get; set; } = string.Empty;
        public int? AssetId { get; set; }
        public string? AssetName { get; set; }
        public int UserId { get; set; }
        public string? UserName { get; set; }
        public int? ZoneId { get; set; }
        public string? ZoneName { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
