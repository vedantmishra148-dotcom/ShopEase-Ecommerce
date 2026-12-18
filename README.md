# ShopEase – Full-Stack E-Commerce Application

ShopEase is a full-stack e-commerce web application built using HTML, CSS, JavaScript, ASP.NET Core Web API, Entity Framework Core, and Microsoft SQL Server.

The application provides an online shopping experience with product browsing, cart management, secure customer authentication, order processing, coupon discounts, and an admin dashboard.

## Features

### Customer Features

- Browse products from the database.
- Search products and filter by category.
- View product details.
- Add products to cart and wishlist.
- Register and log in securely.
- Place orders and view order history.
- Apply coupon codes during checkout.
- Submit product reviews and ratings.

### Admin Features

- Admin authentication and role-based authorization.
- Admin dashboard.
- Add, edit, and delete products.
- View and manage customer orders.
- Update order statuses.
- Manage discount coupons.
- View order and revenue statistics.
## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| C# | Backend programming |
| ASP.NET Core Web API (.NET 10) | REST API |
| Entity Framework Core | Database operations |
| Microsoft SQL Server 2019 | Database |
| ASP.NET Core Identity | User authentication |
| JWT | API authentication |
| Visual Studio 2022 | Development |
| SQL Server Management Studio | Database management |

## Project Structure

ShopEase-Ecommerce/
│
├── Frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── Backend/
│   ├── Controllers/
│   ├── Data/
│   ├── DTOs/
│   ├── Migrations/
│   ├── Models/
│   ├── Services/
│   ├── Program.cs
│   ├── ShopEaseAPI.csproj
│   └── appsettings.json
│
├── .gitignore
└── README.md
How to Run the Project

1. Clone the Repository

git clone https://github.com/vedantmishra148-dotcom/ShopEase-Ecommerce.git

2. Configure the Database

- Open the Backend project in Visual Studio.
- Configure the SQL Server connection string in "appsettings.json".
- Make sure SQL Server is running.

3. Configure JWT

Set the JWT signing key using ASP.NET Core User Secrets or an environment variable. Never publish secret keys.
4. Apply Database Migrations

Open Package Manager Console in Visual Studio and run:

Update-Database

5. Run the Backend

Run the ASP.NET Core API project from Visual Studio.

Swagger URL:

https://localhost:7201/swagger

6. Run the Frontend

Open the "Frontend" folder and run "index.html" using Visual Studio or a local development server such as Live Server.
Future Improvements

- Deploy the frontend and backend online.
- Use a hosted SQL database.
- Integrate a payment gateway.
- Store product reviews and ratings in SQL Server.
- Add automated unit and integration tests.

Author

Developed as a full-stack portfolio project to demonstrate frontend development, ASP.NET Core Web API, database management, authentication, and e-commerce functionality.
