using MyServerApp.Models;
using MyServerApp.Models.DTOs;
using MyServerApp.Helper;
using MySqlConnector;
using System.Data;

namespace MyServerApp.Services
{
    public class UserService : IUserService
    {
        private readonly IConfiguration _configuration;

        public UserService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task<LoginResponseDto?> LoginAsync(LoginDto dto)
        {
            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = "SELECT * FROM users WHERE email = @Email";
            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@Email", dto.Email);

            using var reader = await command.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                var storedHash = reader.GetString("password");
                if (Helpers.PasswordHelper.VerifyPassword(dto.Password, storedHash))
                {
                    return new LoginResponseDto
                    {
                        Id = reader.GetInt32("id"),
                        Name = reader.GetString("name"),
                        Email = reader.GetString("email"),
                        Type = (UserType)reader.GetInt32("type"),
                        Token = JwtHelper.GenerateJwtToken(
                            reader.GetInt32("id"),
                            reader.GetString("email"),
                            ((UserType)reader.GetInt32("type")).ToString(),
                            _configuration)
                    };
                }
            }
            return null;
        }

        public async Task<UserResponseDto> RegisterAsync(RegisterDto dto)
        {
            using var connection = GetConnection();
            await connection.OpenAsync();

            // Check if email already exists
            var checkQuery = "SELECT COUNT(*) FROM users WHERE email = @Email";
            using var checkCommand = new MySqlCommand(checkQuery, connection);
            checkCommand.Parameters.AddWithValue("@Email", dto.Email);
            var existingCount = Convert.ToInt32(await checkCommand.ExecuteScalarAsync());

            if (existingCount > 0)
            {
                throw new InvalidOperationException("Email already registered");
            }

            var query = @"
                INSERT INTO users (name, email, phone, password, type, created_at, updated_at)
                VALUES (@Name, @Email, @Phone, @Password, @Type, @created_at, @updated_at);
                SELECT LAST_INSERT_ID();";

            using var command = new MySqlCommand(query, connection);
            var now = DateTime.UtcNow;
            var hashedPassword = Helpers.PasswordHelper.HashPassword(dto.Password);

            command.Parameters.AddWithValue("@Name", dto.Name);
            command.Parameters.AddWithValue("@Email", dto.Email);
            command.Parameters.AddWithValue("@Phone", dto.Phone);
            command.Parameters.AddWithValue("@Password", hashedPassword);
            command.Parameters.AddWithValue("@Type", (int)dto.Type); // Convert enum to int
            command.Parameters.AddWithValue("@created_at", now);
            command.Parameters.AddWithValue("@updated_at", now);

            var id = Convert.ToInt32(await command.ExecuteScalarAsync());

            return new UserResponseDto
            {
                Id = id,
                Name = dto.Name,
                Email = dto.Email,
                Phone = dto.Phone,
                Type = dto.Type,
                created_at = now,
                updated_at = now
            };
        }

        private MySqlConnection GetConnection()
        {
            return new MySqlConnection(_configuration.GetConnectionString("DefaultConnection"));
        }

        public async Task<IEnumerable<UserResponseDto>> GetAllUsersAsync()
        {
            var users = new List<UserResponseDto>();

            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = "SELECT * FROM users ORDER BY created_at DESC";
            using var command = new MySqlCommand(query, connection);
            using var reader = await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                users.Add(MapToUserResponse(reader));
            }

            return users;
        }

        public async Task<UserResponseDto?> GetUserByIdAsync(int id)
        {
            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = "SELECT * FROM users WHERE id = @Id"; // Fixed column name to lowercase
            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@Id", id);

            using var reader = await command.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return MapToUserResponse(reader);
            }

            return null;
        }

        public async Task<IEnumerable<UserResponseDto>> GetUsersByTypeAsync(UserType type)
        {
            var users = new List<UserResponseDto>();

            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = "SELECT * FROM users WHERE type = @Type ORDER BY created_at DESC";
            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@Type", (int)type); // Convert enum to int

            using var reader = await command.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                users.Add(MapToUserResponse(reader));
            }

            return users;
        }

        // FIXED - CreateUserAsync method
        public async Task<UserResponseDto> CreateUserAsync(CreateUserDto dto)
        {
            using var connection = GetConnection();
            await connection.OpenAsync();

            // Check if email already exists
            var checkQuery = "SELECT COUNT(*) FROM users WHERE email = @Email";
            using var checkCommand = new MySqlCommand(checkQuery, connection);
            checkCommand.Parameters.AddWithValue("@Email", dto.Email);
            var existingCount = Convert.ToInt32(await checkCommand.ExecuteScalarAsync());

            if (existingCount > 0)
            {
                throw new InvalidOperationException("Email already registered");
            }

            var query = @"
                INSERT INTO users (name, email, phone, password, type, created_at, updated_at)
                VALUES (@Name, @Email, @Phone, @Password, @Type, NOW(), NOW());
                SELECT LAST_INSERT_ID();";

            using var command = new MySqlCommand(query, connection);
            
            // Hash the password before storing
            var hashedPassword = Helpers.PasswordHelper.HashPassword(dto.Password);
            
            command.Parameters.AddWithValue("@Name", dto.Name);
            command.Parameters.AddWithValue("@Email", dto.Email);
            command.Parameters.AddWithValue("@Phone", dto.Phone);
            command.Parameters.AddWithValue("@Password", hashedPassword); // Store hashed password
            command.Parameters.AddWithValue("@Type", (int)dto.Type); // FIXED: Convert enum to int

            var id = Convert.ToInt32(await command.ExecuteScalarAsync());

            return new UserResponseDto
            {
                Id = id,
                Name = dto.Name,
                Email = dto.Email,
                Phone = dto.Phone,
                Type = dto.Type,
                created_at = DateTime.UtcNow,
                updated_at = DateTime.UtcNow
            };
        }

        // FIXED - UpdateUserAsync method  
        public async Task<bool> UpdateUserAsync(int id, UpdateUserDto dto)
        {
            using var connection = GetConnection();
            await connection.OpenAsync();

            // Check if email already exists for another user
            if (!string.IsNullOrEmpty(dto.Email))
            {
                var checkQuery = "SELECT COUNT(*) FROM users WHERE email = @Email AND id != @Id";
                using var checkCommand = new MySqlCommand(checkQuery, connection);
                checkCommand.Parameters.AddWithValue("@Email", dto.Email);
                checkCommand.Parameters.AddWithValue("@Id", id);
                var existingCount = Convert.ToInt32(await checkCommand.ExecuteScalarAsync());

                if (existingCount > 0)
                {
                    throw new InvalidOperationException("Email already registered");
                }
            }

            var query = @"
                UPDATE users SET 
                    name = IFNULL(@Name, name),
                    email = IFNULL(@Email, email),
                    phone = IFNULL(@Phone, phone),
                    password = IFNULL(@Password, password),
                    type = IFNULL(@Type, type),
                    updated_at = NOW()
                WHERE id = @Id"; // Fixed column name to lowercase

            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@Id", id);
            command.Parameters.AddWithValue("@Name", (object?)dto.Name ?? DBNull.Value);
            command.Parameters.AddWithValue("@Email", (object?)dto.Email ?? DBNull.Value);
            command.Parameters.AddWithValue("@Phone", (object?)dto.Phone ?? DBNull.Value);
            
            // Hash password if provided
            if (!string.IsNullOrEmpty(dto.Password))
            {
                var hashedPassword = Helpers.PasswordHelper.HashPassword(dto.Password);
                command.Parameters.AddWithValue("@Password", hashedPassword);
            }
            else
            {
                command.Parameters.AddWithValue("@Password", DBNull.Value);
            }
            
            // FIXED: Convert enum to int
            command.Parameters.AddWithValue("@Type", dto.Type.HasValue ? (object)(int)dto.Type.Value : DBNull.Value);

            var rows = await command.ExecuteNonQueryAsync();
            return rows > 0;
        }

        public async Task<bool> DeleteUserAsync(int id)
        {
            using var connection = GetConnection();
            await connection.OpenAsync();

            var query = "DELETE FROM users WHERE id = @Id"; // Fixed column name to lowercase
            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@Id", id);

            var rows = await command.ExecuteNonQueryAsync();
            return rows > 0;
        }

        // FIXED - MapToUserResponse method
        private UserResponseDto MapToUserResponse(MySqlDataReader reader)
        {
            return new UserResponseDto
            {
                Id = reader.GetInt32("id"),
                Name = reader["name"] is DBNull ? string.Empty : reader.GetString("name"),
                Email = reader["email"] is DBNull ? string.Empty : reader.GetString("email"),
                Phone = reader["phone"] is DBNull ? string.Empty : reader.GetString("phone"),
                // FIXED: Read as int and convert to enum
                Type = (UserType)(reader["type"] is DBNull ? 0 : reader.GetInt32("type")),
                created_at = reader["created_at"] is DBNull ? DateTime.MinValue : reader.GetDateTime("created_at"),
                updated_at = reader["updated_at"] is DBNull ? DateTime.MinValue : reader.GetDateTime("updated_at")
            };
        }
    }
}
