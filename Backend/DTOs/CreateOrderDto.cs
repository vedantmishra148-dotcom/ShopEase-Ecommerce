using System.ComponentModel.DataAnnotations;

namespace ShopEaseAPI.DTOs
{
    public class CreateOrderDto
    {
        [Required]
        [StringLength(100)]
        public string CustomerName { get; set; } = string.Empty;

        [StringLength(50)]
        public string? CouponCode { get; set; }

        [Required]
        [MinLength(1)]
        public List<CreateOrderItemDto> Items { get; set; }
            = new List<CreateOrderItemDto>();
    }
}