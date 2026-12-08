-- Preserve the agent-specific profile fields on the canonical User record.
ALTER TABLE "User"
ADD COLUMN "address" TEXT,
ADD COLUMN "kycStatus" "KycStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN "creditLimit" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "parentUserId" TEXT;

UPDATE "User" AS u
SET
    "address" = a."address",
    "kycStatus" = a."kycStatus",
    "creditLimit" = a."creditLimit"
FROM "Agent" AS a
WHERE a."userId" = u."id";

UPDATE "User" AS u
SET "parentUserId" = parent."userId"
FROM "Agent" AS child
JOIN "Agent" AS parent ON child."parentAgentId" = parent."id"
WHERE child."userId" = u."id";

UPDATE "Setting" AS s
SET "key" = 'user:' || a."userId" || ':city'
FROM "Agent" AS a
WHERE s."key" = 'agent:' || a."id" || ':city';

UPDATE "Setting" AS s
SET "key" = 'user:' || a."userId" || ':logo'
FROM "Agent" AS a
WHERE s."key" = 'agent:' || a."id" || ':logo';

-- Agent-owned transactional and profile data is intentionally discarded.
DELETE FROM "Rating";
DELETE FROM "Quote";
DELETE FROM "Customer";
DELETE FROM "MarkupRule";
DELETE FROM "Booking";
DELETE FROM "Wallet";

DROP INDEX "Booking_agentId_status_createdAt_idx";
DROP INDEX "Wallet_agentId_key";
DROP INDEX "MarkupRule_agentId_type_idx";
DROP INDEX "Customer_agentId_phone_idx";
DROP INDEX "Quote_agentId_status_expiresAt_idx";
DROP INDEX "Rating_agentId_createdAt_idx";

ALTER TABLE "Booking" DROP CONSTRAINT "Booking_agentId_fkey";
ALTER TABLE "Wallet" DROP CONSTRAINT "Wallet_agentId_fkey";
ALTER TABLE "MarkupRule" DROP CONSTRAINT "MarkupRule_agentId_fkey";
ALTER TABLE "Customer" DROP CONSTRAINT "Customer_agentId_fkey";
ALTER TABLE "Quote" DROP CONSTRAINT "Quote_agentId_fkey";
ALTER TABLE "Rating" DROP CONSTRAINT "Rating_agentId_fkey";

ALTER TABLE "Booking" RENAME COLUMN "agentId" TO "userId";
ALTER TABLE "Wallet" RENAME COLUMN "agentId" TO "userId";
ALTER TABLE "MarkupRule" RENAME COLUMN "agentId" TO "userId";
ALTER TABLE "Customer" RENAME COLUMN "agentId" TO "userId";
ALTER TABLE "Quote" RENAME COLUMN "agentId" TO "userId";
ALTER TABLE "Rating" RENAME COLUMN "agentId" TO "userId";

ALTER TABLE "Agent" DROP CONSTRAINT "Agent_parentAgentId_fkey";
ALTER TABLE "Agent" DROP CONSTRAINT "Agent_userId_fkey";
DROP TABLE "Agent";

CREATE INDEX "User_parentUserId_idx" ON "User"("parentUserId");
CREATE INDEX "Booking_userId_status_createdAt_idx" ON "Booking"("userId", "status", "createdAt");
CREATE UNIQUE INDEX "Wallet_userId_key" ON "Wallet"("userId");
CREATE INDEX "MarkupRule_userId_type_idx" ON "MarkupRule"("userId", "type");
CREATE INDEX "Customer_userId_phone_idx" ON "Customer"("userId", "phone");
CREATE INDEX "Quote_userId_status_expiresAt_idx" ON "Quote"("userId", "status", "expiresAt");
CREATE INDEX "Rating_userId_createdAt_idx" ON "Rating"("userId", "createdAt");

ALTER TABLE "User"
ADD CONSTRAINT "User_parentUserId_fkey"
FOREIGN KEY ("parentUserId") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Booking"
ADD CONSTRAINT "Booking_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Wallet"
ADD CONSTRAINT "Wallet_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MarkupRule"
ADD CONSTRAINT "MarkupRule_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Customer"
ADD CONSTRAINT "Customer_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Quote"
ADD CONSTRAINT "Quote_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Rating"
ADD CONSTRAINT "Rating_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "Wallet" ("id", "userId", "balance", "createdAt", "updatedAt")
SELECT
    'wallet_' || md5(u."id"),
    u."id",
    0,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "User" AS u
WHERE u."role" = 'AGENT'::"UserRole"
ON CONFLICT ("userId") DO NOTHING;
