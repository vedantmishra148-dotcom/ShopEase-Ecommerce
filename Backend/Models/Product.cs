using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ShopEaseAPI.Models
{
    public class Product
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        [RegularExpression(@".*\S.*",
     ErrorMessage = "Product name cannot contain only spaces.")]
        public string Name { get; set; } = string.Empty;

        [StringLength(1000)]
        public string? Description { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        [Range(0.01, 99999999)]
        public decimal Price { get; set; }

        [Required]
        [StringLength(50)]
        [RegularExpression(@".*\S.*",
     ErrorMessage = "Category cannot contain only spaces.")]
        public string Category { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Image { get; set; }

        [Range(0, 100000)]
        public int Stock { get; set; }

        [Timestamp]
        public byte[] RowVersion { get; set; } = Array.Empty<byte>();

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}