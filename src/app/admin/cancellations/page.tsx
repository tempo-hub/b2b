export const instant = false;

import AdminCancellationsManager, {
  type AdminCancellationItem,
} from "@/components/admin/AdminCancellationsManager";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

export default async function AdminCancellationsPage() {
  await requirePortalUser("ADMIN");

  const cancellations = await prisma.cancellation.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      booking: {
        select: {
          id: true,
          bookingNo: true,
          pickup: true,
          drop: true,
          pickupTime: true,
          total: true,
          userId: true,
          user: {
            select: {
              firstName: true,
              lastName: true,
              companyName: true,
              email: true,
              mobile: true,
            },
          },
          vehicleType: {
            select: { name: true, modelsLabel: true },
          },
        },
      },
    },
  });

  const serialized: AdminCancellationItem[] = cancellations.map((c) => {
    const deadlineMs = c.createdAt.getTime() + 48 * 60 * 60 * 1000;
    const hoursRemaining = Math.max(
      0,
      Math.ceil((deadlineMs - Date.now()) / (1000 * 60 * 60)),
    );

    return {
      id: c.id,
      bookingId: c.booking.id,
      bookingNo: c.booking.bookingNo,
      routeLabel: `${c.booking.pickup} → ${c.booking.drop}`,
      cabLabel: c.booking.vehicleType.modelsLabel || c.booking.vehicleType.name,
      userId: c.booking.userId,
      agentName: `${c.booking.user.firstName} ${c.booking.user.lastName}`.trim(),
      companyName: c.booking.user.companyName,
      agentMobile: c.booking.user.mobile,
      reason: c.reason,
      feedback: c.feedback,
      totalPaidRupees: Math.round(c.booking.total / 100),
      chargeRupees: Math.round(c.charge / 100),
      refundRupees: Math.round(c.refundAmount / 100),
      status: c.status,
      adminNote: c.adminNote,
      hoursRemaining,
      createdAt: c.createdAt.toISOString(),
    };
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <AdminCancellationsManager initialItems={serialized} />
    </main>
  );
}