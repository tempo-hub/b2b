-- Convert existing vendor accounts to agent accounts before removing VENDOR.
ALTER TABLE "User"
ALTER COLUMN "role" DROP DEFAULT;

ALTER TABLE "User"
ALTER COLUMN "role" TYPE TEXT
USING "role"::TEXT;

UPDATE "User"
SET "role" = 'AGENT'
WHERE "role" = 'VENDOR';

DROP TYPE "UserRole";
CREATE TYPE "UserRole" AS ENUM ('AGENT', 'ADMIN');

ALTER TABLE "User"
ALTER COLUMN "role" TYPE "UserRole"
USING "role"::"UserRole";

ALTER TABLE "User"
ALTER COLUMN "role" SET DEFAULT 'AGENT'::"UserRole";

-- Remove vendor links from bookings and ratings.
ALTER TABLE "Booking" DROP COLUMN "vendorId";
ALTER TABLE "Rating" DROP COLUMN "vendorId";

-- Remove vendor-specific fleet and assignment data.
DROP TABLE "BookingAssignment";
DROP TABLE "Vehicle";
DROP TABLE "Driver";
DROP TABLE "RateCard";
DROP TABLE "Vendor";

DROP TYPE "VendorStatus";
DROP TYPE "VehicleStatus";
DROP TYPE "DriverStatus";

-- Remove the vendor audience option from announcements.
ALTER TABLE "Announcement"
ALTER COLUMN "audience" DROP DEFAULT;

ALTER TABLE "Announcement"
ALTER COLUMN "audience" TYPE TEXT
USING "audience"::TEXT;

UPDATE "Announcement"
SET "audience" = 'ALL'
WHERE "audience" = 'VENDORS';

DROP TYPE "AnnouncementAudience";
CREATE TYPE "AnnouncementAudience" AS ENUM ('ALL', 'AGENTS');

ALTER TABLE "Announcement"
ALTER COLUMN "audience" TYPE "AnnouncementAudience"
USING "audience"::"AnnouncementAudience";

ALTER TABLE "Announcement"
ALTER COLUMN "audience" SET DEFAULT 'ALL'::"AnnouncementAudience";
