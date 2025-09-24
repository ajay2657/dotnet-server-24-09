using MyServerApp.Models.DTOs;
using MySqlConnector;

namespace MyServerApp.Services
{
    public class LogsService : ILogsService
    {
        private readonly IConfiguration _configuration;

        public LogsService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        private MySqlConnection GetConnection()
        {
            return new MySqlConnection(_configuration.GetConnectionString("DefaultConnection"));
        }

        public async Task<IEnumerable<LogsResponseDto>> GetAllLogsAsync()
        {
            var logs = new List<LogsResponseDto>();

            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = "SELECT * FROM logs ORDER BY created_at DESC";
            using var command = new MySqlCommand(query, connection);
            using var reader = await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                logs.Add(MapToLogsResponse(reader));
            }

            return logs;
        }

        public async Task<LogsResponseDto?> GetLogByIdAsync(int log_id)
        {
            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = "SELECT * FROM logs WHERE log_id = @log_id";
            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@log_id", log_id);

            using var reader = await command.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return MapToLogsResponse(reader);
            }

            return null;
        }

        public async Task<IEnumerable<LogsResponseDto>> GetLogsByAssetIdAsync(int assetId)
        {
            var logs = new List<LogsResponseDto>();

            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = "SELECT * FROM logs WHERE asset_id = @asset_id ORDER BY created_at DESC";
            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@asset_id", assetId);

            using var reader = await command.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                logs.Add(MapToLogsResponse(reader));
            }

            return logs;
        }

        public async Task<IEnumerable<LogsResponseDto>> GetLogsByUserIdAsync(int userId)
        {
            var logs = new List<LogsResponseDto>();

            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = "SELECT * FROM logs WHERE user_id = @user_id ORDER BY created_at DESC";
            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@user_id", userId);

            using var reader = await command.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                logs.Add(MapToLogsResponse(reader));
            }

            return logs;
        }

        public async Task<IEnumerable<LogsResponseDto>> GetLogsByZoneIdAsync(int zoneId)
        {
            var logs = new List<LogsResponseDto>();

            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = "SELECT * FROM logs WHERE zone_id = @zone_id ORDER BY created_at DESC";
            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@zone_id", zoneId);

            using var reader = await command.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                logs.Add(MapToLogsResponse(reader));
            }

            return logs;
        }

        public async Task<LogsResponseDto> CreateLogAsync(CreateLogsDto dto)
        {
            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = @"
                INSERT INTO logs (asset_id, user_id, zone_id, action, details, created_at)
                VALUES (@asset_id, @user_id, @zone_id, @action, @details, @created_at);
                SELECT LAST_INSERT_ID();";

            using var command = new MySqlCommand(query, connection);
            var now = DateTime.UtcNow;
            
            command.Parameters.AddWithValue("@asset_id", dto.AssetId ?? (object)DBNull.Value);
            command.Parameters.AddWithValue("@user_id", dto.UserId);
            command.Parameters.AddWithValue("@zone_id", dto.ZoneId ?? (object)DBNull.Value);
            command.Parameters.AddWithValue("@action", dto.Action ?? "UNKNOWN");
            command.Parameters.AddWithValue("@details", dto.Details ?? string.Empty);
            command.Parameters.AddWithValue("@created_at", now);

            var log_id = Convert.ToInt32(await command.ExecuteScalarAsync());

            return new LogsResponseDto
            {
                LogId = log_id,
                AssetId = dto.AssetId,
                UserId = dto.UserId,
                ZoneId = dto.ZoneId,
                Action = dto.Action ?? "UNKNOWN",
                Details = dto.Details ?? string.Empty,
                CreatedAt = now
            };
        }

        public async Task<bool> UpdateLogAsync(int log_id, UpdateLogsDto dto)
        {
            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = @"
                UPDATE logs SET 
                    asset_id = IFNULL(@asset_id, asset_id),
                    user_id = IFNULL(@user_id, user_id),
                    zone_id = IFNULL(@zone_id, zone_id),
                    action = IFNULL(@action, action),
                    details = IFNULL(@details, details)
                WHERE log_id = @log_id";

            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@log_id", log_id);
            command.Parameters.AddWithValue("@asset_id", dto.AssetId.HasValue ? (object)dto.AssetId.Value : DBNull.Value);
            command.Parameters.AddWithValue("@user_id", dto.UserId.HasValue ? (object)dto.UserId.Value : DBNull.Value);
            command.Parameters.AddWithValue("@zone_id", dto.ZoneId.HasValue ? (object)dto.ZoneId.Value : DBNull.Value);
            command.Parameters.AddWithValue("@action", (object?)dto.Action ?? DBNull.Value);
            command.Parameters.AddWithValue("@details", (object?)dto.Details ?? DBNull.Value);

            var rows = await command.ExecuteNonQueryAsync();
            return rows > 0;
        }

        public async Task<bool> DeleteLogAsync(int log_id)
        {
            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = "DELETE FROM logs WHERE log_id = @log_id";
            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@log_id", log_id);

            var rows = await command.ExecuteNonQueryAsync();
            return rows > 0;
        }

        // Helper method to create asset movement logs
        public async Task<LogsResponseDto> CreateAssetMovementLogAsync(int assetId, int userId, int fromZoneId, int toZoneId)
        {
            var createDto = new CreateLogsDto
            {
                AssetId = assetId,
                UserId = userId,
                ZoneId = toZoneId,
                Action = "ASSET_MOVED",
                Details = $"Asset moved from zone {fromZoneId} to zone {toZoneId}"
            };

            return await CreateLogAsync(createDto);
        }

        // Helper method to create user action logs
        public async Task<LogsResponseDto> CreateUserActionLogAsync(int userId, string action, string details, int? assetId = null, int? zoneId = null)
        {
            var createDto = new CreateLogsDto
            {
                AssetId = assetId,
                UserId = userId,
                ZoneId = zoneId,
                Action = action,
                Details = details
            };

            return await CreateLogAsync(createDto);
        }

        private LogsResponseDto MapToLogsResponse(MySqlDataReader reader)
        {
            return new LogsResponseDto
            {
                LogId = reader.GetInt32("log_id"),
                AssetId = reader["asset_id"] is DBNull ? null : reader.GetInt32("asset_id"),
                UserId = reader["user_id"] is DBNull ? 0 : reader.GetInt32("user_id"),
                ZoneId = reader["zone_id"] is DBNull ? null : reader.GetInt32("zone_id"),
                Action = reader["action"] is DBNull ? string.Empty : reader.GetString("action"),
                Details = reader["details"] is DBNull ? string.Empty : reader.GetString("details"),
                CreatedAt = reader["created_at"] is DBNull ? DateTime.UtcNow : reader.GetDateTime("created_at")
            };
        }
    }
}
