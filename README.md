# Fit'n Arts Admin Backend

## Setup
1. Create a Postgres database.
2. Copy `.env.example` to `.env` and update values.
3. Run schema:
   - `psql -d <db_name> -f schema.sql`
4. Seed admin user:
   - `npm run seed:admin`
5. Start server:
   - `npm run dev`

## Environment
- `DATABASE_URL` or individual `PG*` variables
- `JWT_SECRET`
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` for seeding
- `CORS_ORIGIN` (comma-separated)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`

## API Base
- `http://localhost:4000/api`

## User Auth (Public)
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

## Public Content
- `GET /api/public/diets`
- `GET /api/public/workouts`
- `GET /api/public/yoga-poses`
- `GET /api/public/subscriptions`

## Subscription Purchase
- `POST /api/subscriptions/purchase` (creates Razorpay order)
- `POST /api/subscriptions/verify` (verifies payment and activates plan)
- `POST /api/webhooks/razorpay` (Razorpay webhook)
