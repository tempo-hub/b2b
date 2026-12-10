CREATE TABLE IF NOT EXISTS "AdminLogin" (
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    CONSTRAINT "AdminLogin_pkey" PRIMARY KEY ("email")
);

ALTER TABLE "User"
ALTER COLUMN "role" DROP DEFAULT;

ALTER TYPE "UserRole" RENAME TO "UserRole_old";
CREATE TYPE "UserRole" AS ENUM ('AGENT');

ALTER TABLE "User"
ALTER COLUMN "role" TYPE "UserRole"
USING (
    CASE
        WHEN "role"::TEXT = 'ADMIN' THEN 'AGENT'
        ELSE "role"::TEXT
    END
)::"UserRole";

DROP TYPE "UserRole_old";

ALTER TABLE "User"
ALTER COLUMN "role" SET DEFAULT 'AGENT'::"UserRole";
