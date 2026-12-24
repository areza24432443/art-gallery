
# Artora — Multi-Vendor Art Marketplace

Artora is a full-stack multi-vendor marketplace designed
for independent artists, sellers, and art enthusiasts.

The project demonstrates modern web development practices,
layered architecture, authentication, authorization,
database design, and maintainable TypeScript code.

## Project Status

Artora V2 is under active development.

Latest development branch:
[develop/v2](https://github.com/areza24432443/art-gallery/tree/develop/v2)

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Next.js 16.4 | Full-stack application framework |
| React 19.3 | User interface |
| TypeScript 5 | Type safety |
| Tailwind CSS 4 | Responsive styling |
| Prisma 7.10 | Database ORM |
| PostgreSQL | Relational database |
| Argon2id | Password hashing |
| JOSE | JWT signing and verification |
| Git & GitHub | Version control |
| Vercel | Deployment platform |

## Features

### Customer

- Browse departments and categories
- Explore artwork and product details
- Product search and filtering
- Shopping cart management
- Wishlist management
- Checkout and order creation
- Account registration and login

### Seller

- Seller dashboard
- Create, update, and delete products
- Product inventory management
- Category selection
- Seller-specific order management
- Product ownership validation

### Administrator

- Admin dashboard
- Seller application management
- Approve or reject seller requests
- Role-based access control

## Application Architecture

Artora uses a layered architecture to separate
responsibilities and improve maintainability.

```text
src/
  app/          Pages and API route handlers
  components/   Reusable UI components
  context/      React Context providers
  reducers/     State management logic
  services/     Application services
  mappers/      Data transformation
  validations/  Input validation and type guards
  types/        Shared TypeScript types
  lib/          Database, authentication and utilities
```

The application uses service functions, validation
layers, DTO-style data mapping, and standardized
product and authentication API responses.

## Authentication and Security

- Password hashing with Argon2id
- Signed JWT authentication
- HTTP-only session cookies
- Database-backed sessions
- Session expiration and revocation
- Login and registration rate limiting
- Role-based authorization
- Seller ownership verification
- Runtime input validation
- Sensitive data filtering
- Expired session and rate-limit cleanup

These features are implemented as part of the ongoing
security improvements in Artora V2.

## Database

The PostgreSQL database is managed using Prisma.

Main models include:

- User
- SellerProfile
- SellerRequest
- Department
- Category
- Product
- Order
- OrderItem
- Session
- RateLimit

## Getting Started

### 1. Clone the repository

```bash
git clone -b develop/v2 https://github.com/areza24432443/art-gallery.git
cd art-gallery
```

### 2. Configure environment variables

Create a `.env` file in the project root.

```env
DATABASE_URL="YOUR_POSTGRESQL_CONNECTION_STRING"
AUTH_SECRET="YOUR_RANDOM_SECRET"
```

Use a dedicated development database.

Never commit real credentials to version control.

### 3. Install dependencies

```bash
npm ci
```

### 4. Apply database migrations

```bash
npx prisma migrate deploy
npx prisma generate
```

### 5. Start the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

Department, category, product, and user data may need
to be populated in the development database.

## Code Quality

The project focuses on:

- Type-safe development
- Separation of concerns
- Reusable components
- Runtime validation
- Consistent API contracts
- Maintainable state management
- Error handling
- Incremental refactoring

### TypeScript check

```bash
npx tsc --noEmit
```

### Production build

```bash
npm run build
```

### Linting

```bash
npm run lint
```

## Roadmap

- [x] Department and category hierarchy
- [x] Product management
- [x] Service and validation layers
- [x] Standardized product API responses
- [x] Password-based authentication
- [x] Session revocation
- [x] Authentication rate limiting
- [ ] Automated testing with Vitest
- [ ] Integration and end-to-end testing
- [ ] Additional security hardening
- [ ] CI/CD improvements
- [ ] Payment integration
- [ ] Progressive Web App features

## Author

Alireza Amiri

Full-Stack Web Developer

Focused on Next.js, React, TypeScript, PostgreSQL,
and maintainable software architecture.

GitHub: https://github.com/areza24432443
