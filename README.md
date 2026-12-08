This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Database and authentication

The app uses Prisma with the PostgreSQL database configured by `DATABASE_URL`.
Set `DIRECT_URL` to the direct Supabase PostgreSQL connection for migrations and
set a strong, private `JWT_SECRET` for signing login sessions. Keep these values
in `.env` and never prefix them with `NEXT_PUBLIC_`.

Email and phone OTP delivery use MSG91. Configure `MSG91_AUTH_KEY`,
`MSG91_EMAIL_TEMPLATE_ID`, `MSG91_EMAIL_FROM_NAME`, `MSG91_EMAIL_FROM`,
`MSG91_EMAIL_DOMAIN`, and `MSG91_OTP_TEMPLATE_ID`. The approved MSG91 email
template must include the `{{otp}}` variable, and the SMS template must use
`VAR1` for the six-digit code. OTPs expire after 5 minutes, and both email and
phone codes must be verified before an account is created. GSTIN is optional;
company name remains required.

Generate the Prisma client and apply the schema during local development:

```bash
npm run db:generate
npm run db:migrate
npm run dev
```

For deployments, run `npm run db:deploy` before starting the application.
Registration and login are handled by `POST /api/auth/register` and
`POST /api/auth/login`. A signed, HTTP-only cookie is used for the seven-day
session; `GET /api/auth/session` returns the current user and
`DELETE /api/auth/session` signs out.

The public homepage uses the public header/footer; `/login` and `/register` use
the auth layout without them. Successful auth redirects to `/dashboard`, which
uses the agent header/footer and checks the signed session on the server.

OTP codes are stored as keyed hashes, expire after 5 minutes, and are limited
to five verification attempts. Registration is rejected until both contact
channels are verified.

## Agent, vendor, and admin portals

The Prisma domain schema includes user accounts, vendors, fleets, routes, rate
cards, bookings, wallets, payments, and the supporting dashboard tables.
Agent profile and booking ownership use `User` directly. Monetary columns are
integer paise. New agent registration creates a user and zero-balance wallet.
The `/admin` and `/vendor` dashboards show live database totals, and each portal
checks the account role and active status on the server. This first portal
release provides dashboard views; user and vendor provisioning is done by a
trusted operator in the database.

The migration that removes the legacy `Agent` table copies its address, KYC,
credit-limit, and parent-account fields to `User`. It intentionally deletes
existing agent bookings and their booking-related records, wallet balances and
transactions, customers, quotes, markup rules, and ratings; zero-balance
wallets are recreated for agent users. Review this data removal before
applying the migration. It is not applied automatically by the assistant.

The agent pages use these session-authenticated endpoints:

- `GET /api/agent/bookings?from=YYYY-MM-DD&to=YYYY-MM-DD` for the selected week.
- `GET /api/agent/reports` for booking rows and paise-based report totals.
- `GET /api/agent/wallet` for the wallet balance and latest transactions.
- `GET` and `PATCH /api/agent/settings` for the agent profile and logo.
- `PATCH /api/agent/settings/password` to verify and update the account password.

Wallet top-ups are deliberately unavailable until a payment gateway is
configured; the endpoint does not credit funds.

After applying migrations, promote an existing active account to admin with
PostgreSQL:

```sql
UPDATE "User"
SET "role" = 'ADMIN'::"UserRole"
WHERE "email" = 'admin@example.com' AND "status" = 'ACTIVE'::"UserStatus";
```

To provision an existing active account as a vendor, create its vendor profile
in the same transaction:

```sql
BEGIN;

UPDATE "User"
SET "role" = 'VENDOR'::"UserRole"
WHERE "email" = 'vendor@example.com' AND "status" = 'ACTIVE'::"UserStatus";

INSERT INTO "Vendor" (
  "id", "userId", "companyName", "rating", "status", "createdAt", "updatedAt"
)
SELECT
  'vendor_' || md5("id"), "id", "companyName", 0,
  'ACTIVE'::"VendorStatus", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "User"
WHERE "email" = 'vendor@example.com' AND "role" = 'VENDOR'::"UserRole"
ON CONFLICT ("userId") DO NOTHING;

COMMIT;
```

Apply the new migration only after reviewing it for the target database. The
development command is `npm run db:migrate`; deployments use `npm run db:deploy`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
