using MyServerApp.Models;
using MyServerApp.Models.DTOs;
using MySqlConnector;

namespace MyServerApp.Services

{
    public class AnalyticsService : IAnalyticsService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<AnalyticsService> _logger;

        public AnalyticsService(IConfiguration configuration, ILogger<AnalyticsService> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        private MySqlConnection GetConnection()
        {
            return new MySqlConnection(_configuration.GetConnectionString("DefaultConnection"));
        }

        public async Task<DashboardAnalyticsDto> GetDashboardAnalyticsAsync()
        {
            using var connection = GetConnection();
            await connection.OpenAsync();

            var analytics = new DashboardAnalyticsDto
            {
                Assets = await GetAssetAnalyticsAsync(connection),
                Zones = await GetZoneAnalyticsAsync(connection),
                Alerts = await GetAlertAnalyticsAsync(connection),
                Users = await GetUserAnalyticsAsync(connection),
                AssetsByZone = await GetAssetsByZoneAsync(connection),
                RecentActivity = await GetRecentActivityAsync(connection, 10)
            };

            return analytics;
        }

        public async Task<List<AssetsByZoneDto>> GetAssetsByZoneAsync()
        {
            using var connection = GetConnection();
            await connection.OpenAsync();
            return await GetAssetsByZoneAsync(connection);
        }

        public async Task<AlertAnalyticsDto> GetAlertsSummaryAsync()
        {
            using var connection = GetConnection();
            await connection.OpenAsync();
            return await GetAlertAnalyticsAsync(connection);
        }

        public async Task<List<RecentActivityDto>> GetRecentActivityAsync()
        {
            using var connection = GetConnection();
            await connection.OpenAsync();
            return await GetRecentActivityAsync(connection, 20);
        }

        private async Task<AssetAnalyticsDto> GetAssetAnalyticsAsync(MySqlConnection connection)
        {
            var assets = new AssetAnalyticsDto();

            try
            {
                // Total assets
                var totalQuery = "SELECT COUNT(*) FROM assets";
                using var totalCmd = new MySqlCommand(totalQuery, connection);
                assets.TotalAssets = Convert.ToInt32(await totalCmd.ExecuteScalarAsync());

                // Assets by zone type
                var zoneTypeQuery = @"
                    SELECT 
                        z.type,
                        COUNT(a.asset_id) as asset_count
                    FROM zones z
                    LEFT JOIN assets a ON z.zone_id = a.zone_id
                    GROUP BY z.type";

                using var zoneCmd = new MySqlCommand(zoneTypeQuery, connection);
                using var zoneReader = await zoneCmd.ExecuteReaderAsync();
                while (await zoneReader.ReadAsync())
                {
                    var zoneType = zoneReader.GetInt32("type");
                    var count = zoneReader.GetInt32("asset_count");
                    
                    if (zoneType == 1) // Restricted
                        assets.AssetsInRestrictedZones = count;
                    else // Unrestricted
                        assets.AssetsInUnrestrictedZones = count;
                }
                zoneReader.Close();

                // Assets by type
                var assetTypeQuery = @"
                    SELECT 
                        COALESCE(type, 'Unknown') as type,
                        COUNT(*) as count
                    FROM assets 
                    GROUP BY COALESCE(type, 'Unknown')
                    ORDER BY count DESC";

                using var typeCmd = new MySqlCommand(assetTypeQuery, connection);
                using var typeReader = await typeCmd.ExecuteReaderAsync();
                while (await typeReader.ReadAsync())
                {
                    var type = typeReader.GetString("type");
                    var count = typeReader.GetInt32("count");
                    var percentage = assets.TotalAssets > 0 ? (double)count / assets.TotalAssets * 100 : 0;

                    assets.AssetsByType.Add(new AssetByTypeDto
                    {
                        Type = type,
                        Count = count,
                        Percentage = Math.Round(percentage, 1)
                    });
                }
                typeReader.Close();

                // Assets with/without permissions
                var permissionQuery = @"
                    SELECT COUNT(DISTINCT asset_id) as assets_with_permissions
                    FROM asset_permissions";

                using var permCmd = new MySqlCommand(permissionQuery, connection);
                var withPermissions = Convert.ToInt32(await permCmd.ExecuteScalarAsync() ?? 0);
                assets.AssetsWithPermissions = withPermissions;
                assets.AssetsWithoutPermissions = assets.TotalAssets - withPermissions;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting asset analytics");
            }

            return assets;
        }

        private async Task<ZoneAnalyticsDto> GetZoneAnalyticsAsync(MySqlConnection connection)
        {
            var zones = new ZoneAnalyticsDto();

            try
            {
                var query = @"
                    SELECT 
                        COUNT(*) as total,
                        SUM(CASE WHEN type = 1 THEN 1 ELSE 0 END) as restricted,
                        SUM(CASE WHEN type = 0 THEN 1 ELSE 0 END) as unrestricted
                    FROM zones";

                using var cmd = new MySqlCommand(query, connection);
                using var reader = await cmd.ExecuteReaderAsync();
                if (await reader.ReadAsync())
                {
                    zones.TotalZones = reader.GetInt32("total");
                    zones.RestrictedZones = reader.GetInt32("restricted");
                    zones.UnrestrictedZones = reader.GetInt32("unrestricted");
                }
                reader.Close();

                // Empty zones
                var emptyZonesQuery = @"
                    SELECT COUNT(*) FROM (
                        SELECT z.zone_id
                        FROM zones z
                        LEFT JOIN assets a ON z.zone_id = a.zone_id
                        GROUP BY z.zone_id
                        HAVING COUNT(a.asset_id) = 0
                    ) empty_zones";

                using var emptyCmd = new MySqlCommand(emptyZonesQuery, connection);
                zones.EmptyZones = Convert.ToInt32(await emptyCmd.ExecuteScalarAsync() ?? 0);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting zone analytics");
            }

            return zones;
        }

        private async Task<AlertAnalyticsDto> GetAlertAnalyticsAsync(MySqlConnection connection)
        {
            var alerts = new AlertAnalyticsDto();

            try
            {
                var query = @"
                    SELECT 
                        COUNT(*) as total,
                        SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) as active,
                        SUM(CASE WHEN severity = 'HIGH' THEN 1 ELSE 0 END) as high_severity,
                        SUM(CASE WHEN severity = 'MEDIUM' THEN 1 ELSE 0 END) as medium_severity,
                        SUM(CASE WHEN severity = 'LOW' THEN 1 ELSE 0 END) as low_severity,
                        SUM(CASE WHEN status != 'READ' OR status IS NULL THEN 1 ELSE 0 END) as unread
                    FROM alerts";

                using var cmd = new MySqlCommand(query, connection);
                using var reader = await cmd.ExecuteReaderAsync();
                if (await reader.ReadAsync())
                {
                    alerts.TotalAlerts = reader.GetInt32("total");
                    alerts.ActiveAlerts = reader.GetInt32("active");
                    alerts.HighSeverityAlerts = reader.GetInt32("high_severity");
                    alerts.MediumSeverityAlerts = reader.GetInt32("medium_severity");
                    alerts.LowSeverityAlerts = reader.GetInt32("low_severity");
                    alerts.UnreadAlerts = reader.GetInt32("unread");
                }
                reader.Close();

                // Alerts by zone
                var zoneAlertsQuery = @"
                    SELECT 
                        z.zone_id,
                        z.zone_name,
                        COUNT(al.alert_id) as alert_count
                    FROM zones z
                    LEFT JOIN alerts al ON z.zone_id = al.zone_id AND al.status = 'ACTIVE'
                    GROUP BY z.zone_id, z.zone_name
                    HAVING alert_count > 0
                    ORDER BY alert_count DESC";

                using var zoneCmd = new MySqlCommand(zoneAlertsQuery, connection);
                using var zoneReader = await zoneCmd.ExecuteReaderAsync();
                while (await zoneReader.ReadAsync())
                {
                    alerts.AlertsByZone.Add(new AlertsByZoneDto
                    {
                        ZoneId = zoneReader.GetInt32("zone_id"),
                        ZoneName = zoneReader.GetString("zone_name"),
                        AlertCount = zoneReader.GetInt32("alert_count")
                    });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting alert analytics");
            }

            return alerts;
        }

        private async Task<UserAnalyticsDto> GetUserAnalyticsAsync(MySqlConnection connection)
        {
            var users = new UserAnalyticsDto();

            try
            {
                var query = @"
                    SELECT 
                        COUNT(*) as total,
                        SUM(CASE WHEN type = 1 THEN 1 ELSE 0 END) as supervisors,
                        SUM(CASE WHEN type = 0 THEN 1 ELSE 0 END) as workers
                    FROM users";

                using var cmd = new MySqlCommand(query, connection);
                using var reader = await cmd.ExecuteReaderAsync();
                if (await reader.ReadAsync())
                {
                    users.TotalUsers = reader.GetInt32("total");
                    users.Supervisors = reader.GetInt32("supervisors");
                    users.Workers = reader.GetInt32("workers");
                    users.ActiveUsers = users.TotalUsers;
                }
                reader.Close();

                // Users with permissions
                var permissionQuery = "SELECT COUNT(DISTINCT user_id) FROM asset_permissions";
                using var permCmd = new MySqlCommand(permissionQuery, connection);
                users.UsersWithPermissions = Convert.ToInt32(await permCmd.ExecuteScalarAsync() ?? 0);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting user analytics");
            }

            return users;
        }

        private async Task<List<AssetsByZoneDto>> GetAssetsByZoneAsync(MySqlConnection connection)
        {
            var assetsByZone = new List<AssetsByZoneDto>();

            try
            {
                var query = @"
                    SELECT 
                        z.zone_id,
                        z.zone_name,
                        CASE WHEN z.type = 1 THEN 'Restricted' ELSE 'Unrestricted' END as zone_type,
                        COUNT(a.asset_id) as asset_count
                    FROM zones z
                    LEFT JOIN assets a ON z.zone_id = a.zone_id
                    GROUP BY z.zone_id, z.zone_name, z.type
                    ORDER BY asset_count DESC";

                using var cmd = new MySqlCommand(query, connection);
                using var reader = await cmd.ExecuteReaderAsync();

                var totalAssets = 0;
                var tempResults = new List<AssetsByZoneDto>();

                while (await reader.ReadAsync())
                {
                    var assetCount = reader.GetInt32("asset_count");
                    totalAssets += assetCount;

                    tempResults.Add(new AssetsByZoneDto
                    {
                        ZoneId = reader.GetInt32("zone_id"),
                        ZoneName = reader.GetString("zone_name"),
                        ZoneType = reader.GetString("zone_type"),
                        AssetCount = assetCount,
                        Percentage = 0
                    });
                }
                reader.Close();

                // Calculate percentages
                foreach (var item in tempResults)
                {
                    item.Percentage = totalAssets > 0 ? Math.Round((double)item.AssetCount / totalAssets * 100, 1) : 0;
                    assetsByZone.Add(item);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting assets by zone");
            }

            return assetsByZone;
        }

        private async Task<List<RecentActivityDto>> GetRecentActivityAsync(MySqlConnection connection, int limit = 10)
        {
            var activities = new List<RecentActivityDto>();

            try
            {
                var query = @"
                    SELECT 
                        l.log_id,
                        l.action,
                        l.details,
                        l.asset_id,
                        a.asset_name,
                        l.user_id,
                        u.name as user_name,
                        l.zone_id,
                        z.zone_name,
                        l.created_at
                    FROM logs l
                    LEFT JOIN assets a ON l.asset_id = a.asset_id
                    LEFT JOIN users u ON l.user_id = u.id
                    LEFT JOIN zones z ON l.zone_id = z.zone_id
                    ORDER BY l.created_at DESC
                    LIMIT @limit";

                using var cmd = new MySqlCommand(query, connection);
                cmd.Parameters.AddWithValue("@limit", limit);
                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    activities.Add(new RecentActivityDto
                    {
                        LogId = reader.GetInt32("log_id"),
                        Action = reader.GetString("action"),
                        Details = reader.GetString("details"),
                        AssetId = reader["asset_id"] is DBNull ? null : reader.GetInt32("asset_id"),
                        AssetName = reader["asset_name"] as string,
                        UserId = reader.GetInt32("user_id"),
                        UserName = reader["user_name"] as string,
                        ZoneId = reader["zone_id"] is DBNull ? null : reader.GetInt32("zone_id"),
                        ZoneName = reader["zone_name"] as string,
                        CreatedAt = reader.GetDateTime("created_at")
                    });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting recent activity");
            }

            return activities;
        }
    }
}
