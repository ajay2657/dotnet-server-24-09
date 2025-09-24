using MyServerApp.Models.DTOs;

namespace MyServerApp.Services
{
    public interface ILogsService
    {
        Task<IEnumerable<LogsResponseDto>> GetAllLogsAsync();
        Task<LogsResponseDto?> GetLogByIdAsync(int logId);
        Task<IEnumerable<LogsResponseDto>> GetLogsByAssetIdAsync(int assetId);
        Task<IEnumerable<LogsResponseDto>> GetLogsByUserIdAsync(int userId);
        Task<IEnumerable<LogsResponseDto>> GetLogsByZoneIdAsync(int zoneId);
        Task<LogsResponseDto> CreateLogAsync(CreateLogsDto dto);
        Task<bool> UpdateLogAsync(int logId, UpdateLogsDto dto);
        Task<bool> DeleteLogAsync(int logId);
        Task<LogsResponseDto> CreateAssetMovementLogAsync(int assetId, int userId, int fromZoneId, int toZoneId);
        Task<LogsResponseDto> CreateUserActionLogAsync(int userId, string action, string details, int? assetId = null, int? zoneId = null);
    }
}
