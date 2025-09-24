using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyServerApp.Models.DTOs;
using MyServerApp.Services;

namespace MyServerApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AnalyticsController : ControllerBase
    {
        private readonly IAnalyticsService _analyticsService;
        private readonly ILogger<AnalyticsController> _logger;

        public AnalyticsController(IAnalyticsService analyticsService, ILogger<AnalyticsController> logger)
        {
            _analyticsService = analyticsService;
            _logger = logger;
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboardAnalytics()
        {
            try
            {
                var analytics = await _analyticsService.GetDashboardAnalyticsAsync();
                return Ok(new
                {
                    success = true,
                    data = analytics,
                    message = "Dashboard analytics retrieved successfully"
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving dashboard analytics");
                return StatusCode(500, new { success = false, message = "An error occurred while retrieving analytics" });
            }
        }

        [HttpGet("assets/by-zone")]
        public async Task<IActionResult> GetAssetsByZone()
        {
            try
            {
                var assetsByZone = await _analyticsService.GetAssetsByZoneAsync();
                return Ok(new
                {
                    success = true,
                    data = assetsByZone,
                    message = "Assets by zone retrieved successfully"
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving assets by zone");
                return StatusCode(500, new { success = false, message = "An error occurred" });
            }
        }

        [HttpGet("alerts/summary")]
        public async Task<IActionResult> GetAlertsSummary()
        {
            try
            {
                var alertsSummary = await _analyticsService.GetAlertsSummaryAsync();
                return Ok(new
                {
                    success = true,
                    data = alertsSummary,
                    message = "Alerts summary retrieved successfully"
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving alerts summary");
                return StatusCode(500, new { success = false, message = "An error occurred" });
            }
        }

        [HttpGet("activity/recent")]
        public async Task<IActionResult> GetRecentActivity()
        {
            try
            {
                var recentActivity = await _analyticsService.GetRecentActivityAsync();
                return Ok(new
                {
                    success = true,
                    data = recentActivity,
                    message = "Recent activity retrieved successfully"
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving recent activity");
                return StatusCode(500, new { success = false, message = "An error occurred" });
            }
        }
    }
}
