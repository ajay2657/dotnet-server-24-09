using Microsoft.AspNetCore.Mvc;
using MyServerApp.Models;
using MyServerApp.Models.DTOs;
using MyServerApp.Services;
using MySqlConnector;

namespace MyServerApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LogsController : Controller
    {
        private readonly ILogsService _logsService;
        private readonly IConfiguration _configuration;
        private readonly ILogger<LogsController> _logger;

        public LogsController(ILogsService logsService, IConfiguration configuration, ILogger<LogsController> logger)
        {
            _logsService = logsService;
            _configuration = configuration;
            _logger = logger;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllLogs()
        {
            try
            {
                var logs = await _logsService.GetAllLogsAsync();
                return Ok(new 
                { 
                    success = true,
                    data = logs,
                    message = "Logs retrieved successfully"
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving all logs");
                return StatusCode(500, new { success = false, message = "An error occurred while retrieving logs" });
            }
        }

        [HttpGet("{log_id}")]
        public async Task<IActionResult> GetLogById(int log_id)
        {
            try
            {
                var log = await _logsService.GetLogByIdAsync(log_id);
                if (log == null)
                {
                    return NotFound(new { success = false, message = $"Log with ID {log_id} not found" });
                }
                return Ok(new 
                { 
                    success = true,
                    data = log,
                    message = "Log retrieved successfully"
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving log with ID {LogId}", log_id);
                return StatusCode(500, new { success = false, message = "An error occurred while retrieving the log" });
            }
        }

        // NEW ENDPOINT: Get logs by asset ID, ordered by created_at DESC
        [HttpGet("asset/{assetId}")]
        public async Task<IActionResult> GetLogsByAssetId(int assetId)
        {
            try
            {
                var logs = await _logsService.GetLogsByAssetIdAsync(assetId);
                return Ok(new 
                { 
                    success = true,
                    data = logs,
                    count = logs.Count(),
                    message = $"Logs for asset {assetId} retrieved successfully"
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving logs for asset {AssetId}", assetId);
                return StatusCode(500, new { success = false, message = "An error occurred while retrieving asset logs" });
            }
        }

        // BONUS: Get logs by user ID
        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetLogsByUserId(int userId)
        {
            try
            {
                var logs = await _logsService.GetLogsByUserIdAsync(userId);
                return Ok(new 
                { 
                    success = true,
                    data = logs,
                    count = logs.Count(),
                    message = $"Logs for user {userId} retrieved successfully"
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving logs for user {UserId}", userId);
                return StatusCode(500, new { success = false, message = "An error occurred while retrieving user logs" });
            }
        }

        // BONUS: Get logs by zone ID
        [HttpGet("zone/{zoneId}")]
        public async Task<IActionResult> GetLogsByZoneId(int zoneId)
        {
            try
            {
                var logs = await _logsService.GetLogsByZoneIdAsync(zoneId);
                return Ok(new 
                { 
                    success = true,
                    data = logs,
                    count = logs.Count(),
                    message = $"Logs for zone {zoneId} retrieved successfully"
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving logs for zone {ZoneId}", zoneId);
                return StatusCode(500, new { success = false, message = "An error occurred while retrieving zone logs" });
            }
        }

        [HttpPost]
        public async Task<IActionResult> CreateLog([FromBody] CreateLogsDto dto)
        {
            try
            {
                if (dto == null) 
                {
                    return BadRequest(new { success = false, message = "Log data is null" });
                }

                if (!ModelState.IsValid)
                {
                    return BadRequest(new { success = false, message = "Invalid data", errors = ModelState });
                }

                var log = await _logsService.CreateLogAsync(dto);
                return Ok(new 
                { 
                    success = true,
                    data = log,
                    message = "Log added successfully" 
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating log");
                return StatusCode(500, new { success = false, message = "An error occurred while creating the log" });
            }
        }

        [HttpPut("{log_id}")]
        public async Task<IActionResult> UpdateLog(int log_id, [FromBody] UpdateLogsDto dto)
        {
            try
            {
                if (!ModelState.IsValid) 
                {
                    return BadRequest(new { success = false, message = "Invalid data", errors = ModelState });
                }

                var updated = await _logsService.UpdateLogAsync(log_id, dto);
                if (!updated)
                {
                    return NotFound(new { success = false, message = $"Log with ID {log_id} not found" });
                }
                
                return Ok(new { success = true, message = "Log updated successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating log with ID {LogId}", log_id);
                return StatusCode(500, new { success = false, message = "An error occurred while updating the log" });
            }
        }

        [HttpDelete("{log_id}")]
        public async Task<IActionResult> DeleteLog(int log_id)
        {
            try
            {
                var deleted = await _logsService.DeleteLogAsync(log_id);
                if (!deleted)
                {
                    return NotFound(new { success = false, message = $"Log with ID {log_id} not found" });
                }
                
                return Ok(new { success = true, message = "Log deleted successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting log with ID {LogId}", log_id);
                return StatusCode(500, new { success = false, message = "An error occurred while deleting the log" });
            }
        }

        [HttpGet("test-connection")]
        public IActionResult TestConnection()
        {
            try
            {
                using var conn = new MySqlConnection(_configuration.GetConnectionString("DefaultConnection"));
                conn.Open();
                return Ok(new 
                { 
                    success = true,
                    message = "Connection successful", 
                    timestamp = DateTime.UtcNow 
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Database connection test failed");
                return StatusCode(500, new { success = false, error = ex.Message });
            }
        }
    }
}
