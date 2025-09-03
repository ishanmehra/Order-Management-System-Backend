# B2B Order Management System

A Node.js-based order management system for B2B commerce. I built this to solve the chaos of managing orders through emails and spreadsheets - something I'm sure many of us have dealt with.

## What it does

This system connects buyers with suppliers in a clean, organized way. Buyers can browse products and place orders, suppliers can manage their inventory and fulfill orders, and admins can oversee the entire process.

The real differentiator here is the real-time updates. When an order status changes, everyone involved knows immediately. No more "Did you get my email?" conversations.

## Key features

- **Role-based access** - Buyers, suppliers, and admins each see what they need to see
- **Real-time updates** - WebSocket integration keeps everyone in sync
- **Smart unit conversions** - Order in kilograms, supplier stocks in grams? No problem
- **Complete audit trail** - Every change is tracked with timestamps and user info
- **Inventory management** - Stock levels update automatically when orders are placed

## Tech stack

Built with technologies I trust for production applications:

- Node.js + Express for the backend
- PostgreSQL with Prisma ORM for data
- JWT for authentication  
- WebSocket for real-time features
- Express-validator for input validation

## Project structure

```
src/
├── controllers/     # Handle incoming requests
├── middleware/      # Authentication and validation
├── routes/         # API endpoint definitions  
├── services/       # Business logic
├── websocket/      # Real-time communication
└── server.js       # Application entry point

prisma/
├── migrations/     # Database version history
└── schema.prisma   # Database schema
```

## Getting started

### Prerequisites

You'll need Node.js 16+ and PostgreSQL 14+ installed.

### Setup

1. Clone and install dependencies:
```bash
git clone <repository-url>
cd oms
npm install
```

2. Create your `.env` file:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/oms_db"
JWT_SECRET="your-jwt-secret-key"
PORT=3000
```

3. Set up the database:
```bash
npm run prisma:generate
npm run prisma:migrate
```

4. Start the server:
```bash
npm run dev  # Development
npm start    # Production
```

The API will be available at `http://localhost:3000`.

## Testing the API

I've created a Postman collection that covers all the endpoints:

**[Test the API here](https://www.postman.com/water7/workspace/oms/collection/39976883-05da73ee-e537-4f9d-985e-433aef841689?action=share&creator=39976883)**

The collection includes:
- All 16 API endpoints with sample data
- Automatic token management for authentication
- A logical testing flow from user registration to order fulfillment

You can also import the `OMS-API-Postman-Collection.json` file if you prefer to work locally.

## Available commands

- `npm start` - Start the production server
- `npm run dev` - Start development server with auto-reload
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio (visual database browser)

## API endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user (buyer, supplier, or admin - only one admin allowed)
- `POST /api/v1/auth/login` - Login and get JWT token

### Products
- `GET /api/v1/products` - Get all products (public)
- `POST /api/v1/products` - Create product (suppliers only)
- `PATCH /api/v1/products/:id` - Update product (suppliers only)
- `PATCH /api/v1/products/:id/stock` - Update stock quantity (suppliers only)

### Orders
- `GET /api/v1/orders` - Get orders (filtered by user role)
- `POST /api/v1/orders` - Create new order (buyers only)
- `PATCH /api/v1/orders/:id/status` - Update order status (admins only)

### Admin
- `GET /api/v1/admin/analytics` - Get system analytics (admins only)

## User roles

### Buyers
Can browse products, place orders, and track their order history. They see real-time updates when order statuses change.

### Suppliers
Can add and manage their products, update inventory, and see orders that include their products. They get notified when new orders come in.

### Admins  
Have full system access. They can approve or reject orders, access analytics, and monitor the entire platform. The system allows only one admin user to exist at a time.

## How it works

Here's a typical flow:

1. A supplier registers and adds products to the catalog
2. A buyer browses products and places an order
3. The system checks inventory and creates the order
4. An admin reviews and approves the order
5. Stock levels are automatically updated
6. Everyone gets real-time notifications of status changes

The system handles unit conversions automatically. If a product is listed in kilograms but someone orders in grams, the math is handled behind the scenes.

## Database structure

The core entities are:

- **Users** - Buyers, suppliers, and admins
- **Products** - Items with pricing and inventory info
- **Orders** - Purchase requests containing multiple items
- **OrderItems** - Individual product/quantity pairs within orders
- **OrderStatusHistory** - Complete audit trail of status changes

Every order change is logged with timestamps and user information.

## Security

JWT-based authentication with role-based access control. Passwords are hashed with bcrypt, and Prisma provides protection against SQL injection.

## Real-time features

WebSocket integration keeps users updated with live order status changes and inventory updates.

## Error handling

Standard HTTP status codes are used:
- 200/201 for success
- 400 for validation errors
- 401 for authentication issues
- 403 for authorization failures
- 404 for not found
- 500 for server errors

## Contributing

Feel free to submit issues or pull requests. The codebase is organized to be easy to extend.

## License

ISC License
