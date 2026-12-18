using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using System.Text;
using System.ComponentModel.DataAnnotations;

namespace ShopEaseAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<IdentityUser> _userManager;
        private readonly SignInManager<IdentityUser> _signInManager;
        private readonly IConfiguration _configuration;

        public AuthController(
     UserManager<IdentityUser> userManager,
     SignInManager<IdentityUser> signInManager,
     IConfiguration configuration)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _configuration = configuration;
        }

        // POST: api/Auth/register
        [HttpPost("register")]
        public async Task<IActionResult> Register(
            RegisterRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Name) ||
     string.IsNullOrWhiteSpace(request.Email) ||
     string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest("Name, email and password are required.");
            }

            var existingUser = await _userManager.FindByEmailAsync(
                request.Email.Trim());

            if (existingUser != null)
            {
                return BadRequest("Email is already registered.");
            }

            var user = new IdentityUser
            {
                UserName = request.Email.Trim(),
                Email = request.Email.Trim()
            };

            var result = await _userManager.CreateAsync(
                user, request.Password);

            if (!result.Succeeded)
            {
                return BadRequest(result.Errors.Select(e => e.Description));
            }
            await _userManager.AddClaimAsync(
                user,
                new Claim(ClaimTypes.Name, request.Name.Trim())
            );

            return Ok(new
            {
                message = "Registration successful!"
            });
        }

        // POST: api/Auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login(
            LoginRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest("Email and password are required.");
            }

            var user = await _userManager.FindByEmailAsync(
                request.Email.Trim());

            if (user == null)
            {
                return Unauthorized("Invalid email or password.");
            }

            var signInResult =
     await _signInManager.CheckPasswordSignInAsync(
         user,
         request.Password,
         lockoutOnFailure: true
     );

            if (signInResult.IsLockedOut)
            {
                return Unauthorized(
                    "Account temporarily locked. Please try again later."
                );
            }

            if (!signInResult.Succeeded)
            {
                return Unauthorized("Invalid email or password.");
            }

            var jwtKey = _configuration["Jwt:Key"]
                ?? throw new InvalidOperationException(
                    "JWT key is missing.");

            var userClaims = await _userManager.GetClaimsAsync(user);

            var claims = new List<Claim>
{
    new Claim(ClaimTypes.NameIdentifier, user.Id),
    new Claim(ClaimTypes.Email, user.Email!)
};
            var userRoles = await _userManager.GetRolesAsync(user);

            foreach (var role in userRoles)
            {
                claims.Add(new Claim(ClaimTypes.Role, role));
            }

            var nameClaim = userClaims.FirstOrDefault(
                c => c.Type == ClaimTypes.Name);

            if (nameClaim != null)
            {
                claims.Add(nameClaim);
            }

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtKey));

            var credentials = new SigningCredentials(
                key, SecurityAlgorithms.HmacSha256);

            var expires = DateTime.UtcNow.AddHours(2);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = expires,
                SigningCredentials = credentials
            };

            var token = new JsonWebTokenHandler()
                .CreateToken(tokenDescriptor);

            return Ok(new
            {
                message = "Login successful!",
                token = token,
                email = user.Email,
                roles = userRoles,
                expiration = DateTime.UtcNow.AddHours(2)
            });
        }
    }

    public class RegisterRequest
    {
        [Required(ErrorMessage = "Name is required.")]
        [StringLength(100, MinimumLength = 2,
            ErrorMessage = "Name must be between 2 and 100 characters.")]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email is required.")]
        [EmailAddress(ErrorMessage = "Enter a valid email address.")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Password is required.")]
        [StringLength(100, MinimumLength = 8,
            ErrorMessage = "Password must be at least 8 characters.")]
        public string Password { get; set; } = string.Empty;
    }
}