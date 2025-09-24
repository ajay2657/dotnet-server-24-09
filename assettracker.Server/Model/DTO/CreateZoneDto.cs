using System.ComponentModel.DataAnnotations;

namespace MyServerApp.Models.DTOs
{
    public class CreateZoneDto
    {
        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        public ZoneType Type { get; set; }
    }
}
