using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ShopEaseAPI.Models
{
    public class Coupon
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(50)]
        [RegularExpression(@".*\S.*",
    ErrorMessage = "Coupon code cannot contain only spaces.")]
        public string Code { get; set; } = string.Empty;

        [Required]
        [RegularExpression("^(?i:percentage|fixed)$",
    ErrorMessage = "Discount type must be percentage or fixed.")]
        public string DiscountType { get; set; } = "percentage";

        [Column(TypeName = "decimal(18,2)")]
        [Range(1, 100000)]
        public decimal DiscountValue { get; set; }

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}