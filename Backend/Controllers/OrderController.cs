using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using ShopEaseAPI.Data;
using ShopEaseAPI.DTOs;
using ShopEaseAPI.Models;

namespace ShopEaseAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrderController : ControllerBase
    {
        private readonly ShopEaseDbContext _context;

        public OrderController(ShopEaseDbContext context)
        {
            _context = context;
        }
        // GET: api/Order/admin
        // Admin can view all customer orders.

        [Authorize(Roles = "Admin")]
        [HttpGet("admin")]
        public async Task<ActionResult<IEnumerable<Order>>> GetAllOrdersForAdmin()
        {
            var orders = await _context.Orders
                .Include(o => o.Items)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            return Ok(orders);
        }

        // GET: api/Order
        // Customers can see only their own orders.
        [Authorize]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Order>>> GetOrders()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var orders = await _context.Orders
                .Where(o => o.UserId == userId)
                .Include(o => o.Items)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            return Ok(orders);
        }

        // GET: api/Order/5
        [Authorize]
        [HttpGet("{id}")]
        public async Task<ActionResult<Order>> GetOrder(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var order = await _context.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.Id == id && o.UserId == userId);

            if (order == null)
                return NotFound("Order not found.");

            return Ok(order);
        }

        // POST: api/Order
        [Authorize]
        [HttpPost]
        public async Task<IActionResult> CreateOrder(CreateOrderDto orderDto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            if (orderDto.Items == null || !orderDto.Items.Any())
                return BadRequest("Order must contain at least one item.");

            // Combine duplicate product IDs.
            var requestedItems = orderDto.Items
                .GroupBy(i => i.ProductId)
                .Select(g => new
                {
                    ProductId = g.Key,
                    Quantity = g.Sum(i => i.Quantity)
                })
                .ToList();

            var orderItems = new List<OrderItem>();
            decimal subtotal = 0;

            foreach (var item in requestedItems)
            {
                var product = await _context.Products
                    .FirstOrDefaultAsync(p => p.Id == item.ProductId);

                if (product == null)
                    return BadRequest($"Product {item.ProductId} not found.");

                if (!product.IsActive)
                    return BadRequest($"{product.Name} is unavailable.");

                if (product.Stock < item.Quantity)
                    return BadRequest($"Insufficient stock for {product.Name}.");

                subtotal += product.Price * item.Quantity;

                orderItems.Add(new OrderItem
                {
                    ProductId = product.Id,
                    ProductName = product.Name,
                    UnitPrice = product.Price,
                    Quantity = item.Quantity
                });
            }

            // Coupon calculation using SQL Server.
            decimal discount = 0;

            string? couponCode = orderDto.CouponCode?
                .Trim().ToUpperInvariant();

            if (!string.IsNullOrEmpty(couponCode))
            {
                var coupon = await _context.Coupons
                    .FirstOrDefaultAsync(c =>
                        c.Code == couponCode && c.IsActive);

                if (coupon == null)
                    return BadRequest("Invalid or inactive coupon code.");

                if (coupon.DiscountType == "percentage")
                {
                    if (coupon.DiscountValue > 100)
                        return BadRequest("Invalid coupon discount.");

                    discount = subtotal * coupon.DiscountValue / 100m;
                }
                else if (coupon.DiscountType == "fixed")
                {
                    discount = Math.Min(coupon.DiscountValue, subtotal);
                }
                else
                {
                    return BadRequest("Invalid coupon discount type.");
                }
            }

            var customerName =
                User.FindFirstValue(ClaimTypes.Name)
                ?? User.FindFirstValue(ClaimTypes.Email)
                ?? "Customer";
            var order = new Order
            {
                CustomerName = customerName,
                UserId = userId,
                OrderDate = DateTime.UtcNow,
                Subtotal = subtotal,
                Discount = discount,
                CouponCode = couponCode,
                Total = subtotal - discount,
                Status = "Order Placed",
                Items = orderItems
            };

            // Deduct stock.
            foreach (var item in requestedItems)
            {
                var product = await _context.Products
                    .FirstAsync(p => p.Id == item.ProductId);

                product.Stock -= item.Quantity;
            }

            _context.Orders.Add(order);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                return Conflict(
                    "Product stock was changed by another order. Please refresh and try again."
                );
            }

            return Ok(new
            {
                message = "Order placed successfully!",
                orderId = order.Id,
                total = order.Total
            });
        }

        // PUT: api/Order/5/status
        // Admin authorization will be added when server-side
        // admin roles are configured.
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateOrderStatus(
            int id, UpdateOrderStatusDto statusDto)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
                return NotFound("Order not found.");

            var allowedStatuses = new[]
            {
                "Order Placed",
                "Processing",
                "Shipped",
                "Delivered",
                "Cancelled"
            };

            if (!allowedStatuses.Contains(statusDto.Status))
                return BadRequest("Invalid order status.");

            if (order.Status == "Cancelled" &&
                statusDto.Status != "Cancelled")
            {
                return BadRequest(
                    "A cancelled order cannot be reactivated.");
            }

            if (statusDto.Status == "Cancelled" &&
                order.Status != "Cancelled")
            {
                foreach (var item in order.Items)
                {
                    var product = await _context.Products
                        .FindAsync(item.ProductId);

                    if (product != null)
                        product.Stock += item.Quantity;
                }
            }

            order.Status = statusDto.Status;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                return Conflict(
                    "Product stock was changed by another operation. Please refresh and try again."
                );
            }

            return NoContent();
        }
    }
}