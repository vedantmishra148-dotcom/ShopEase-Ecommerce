using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopEaseAPI.Data;
using ShopEaseAPI.Models;

namespace ShopEaseAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CouponController : ControllerBase
    {
        private readonly ShopEaseDbContext _context;

        public CouponController(ShopEaseDbContext context)
        {
            _context = context;
        }

        // GET: api/Coupon
        [HttpGet]
        public async Task<IActionResult> GetCoupons()
        {
            var coupons = await _context.Coupons.ToListAsync();
            return Ok(coupons);
        }

        // POST: api/Coupon
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> AddCoupon(Coupon coupon)
        {
            coupon.Code = coupon.Code.Trim().ToUpperInvariant();

            coupon.DiscountType =
                coupon.DiscountType.Trim().ToLowerInvariant();

            if (coupon.DiscountType == "percentage" &&
                coupon.DiscountValue > 100)
            {
                return BadRequest(
                    "Percentage discount cannot exceed 100%."
                );
            }

            var exists = await _context.Coupons
                .AnyAsync(c => c.Code == coupon.Code);

            if (exists)
            {
                return BadRequest("Coupon code already exists.");
            }

            _context.Coupons.Add(coupon);

            await _context.SaveChangesAsync();

            return Ok(coupon);
        }

        // PUT: api/Coupon/5
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCoupon(
     int id, Coupon coupon)
        {
            var existing = await _context.Coupons.FindAsync(id);

            if (existing == null)
            {
                return NotFound();
            }

            string newCode =
                coupon.Code.Trim().ToUpperInvariant();

            string newDiscountType =
                coupon.DiscountType.Trim().ToLowerInvariant();

            if (newDiscountType == "percentage" &&
                coupon.DiscountValue > 100)
            {
                return BadRequest(
                    "Percentage discount cannot exceed 100%."
                );
            }

            var duplicateExists = await _context.Coupons
                .AnyAsync(c => c.Code == newCode && c.Id != id);

            if (duplicateExists)
            {
                return BadRequest("Coupon code already exists.");
            }

            existing.Code = newCode;
            existing.DiscountType = newDiscountType;
            existing.DiscountValue = coupon.DiscountValue;
            existing.IsActive = coupon.IsActive;

            await _context.SaveChangesAsync();

            return Ok(existing);
        }

        // DELETE: api/Coupon/5
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCoupon(int id)
        {
            var coupon = await _context.Coupons.FindAsync(id);

            if (coupon == null)
                return NotFound();

            _context.Coupons.Remove(coupon);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}