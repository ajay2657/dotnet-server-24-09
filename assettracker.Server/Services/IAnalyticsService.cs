using MyServerApp.Models;
using MyServerApp.Models.DTOs;

namespace MyServerApp.Services
{
    public interface IAnalyticsService
    {
        Task<DashboardAnalyticsDto> GetDashboardAnalyticsAsync();
        Task<List<AssetsByZoneDto>> GetAssetsByZoneAsync();
        Task<AlertAnalyticsDto> GetAlertsSummaryAsync();
        Task<List<RecentActivityDto>> GetRecentActivityAsync();
    }
}
