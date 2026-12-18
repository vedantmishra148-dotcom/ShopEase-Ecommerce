using System.ComponentModel.DataAnnotations;

namespace ShopEaseAPI.DTOs
{
    public class UpdateOrderStatusDto
    {
        [Required]
        [StringLength(30)]
        public string Status { get; set; } = string.Empty;
    }
}