import { NextRequest, NextResponse } from "next/server";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppText } from "@/lib/whatsapp";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const admin = await requirePortalUser("ADMIN");
    const { id } = await context.params;
    const { driverName, driverPhone, vehicleNo } = await req.json();

    if (!driverName || !driverPhone || !vehicleNo) {
      return NextResponse.json({ error: "Missing driver or vehicle details." }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    // Attempt to update driver details if fields exist in schema, otherwise update status
    const updateData: any = { status: "DRIVER_ASSIGNED" };
    
    // Safely check what fields are supported on booking schema
    if ("driverName" in prisma.booking.fields) updateData.driverName = driverName;
    if ("driverPhone" in prisma.booking.fields) updateData.driverPhone = driverPhone;
    if ("vehicleNo" in prisma.booking.fields) updateData.vehicleNo = vehicleNo;

    const updated = await prisma.booking.update({
      where: { id },
      data: updateData,
    });

    // Notify Agent via WhatsApp
    if (booking.user?.mobile) {
      await sendWhatsAppText({
        to: booking.user.mobile,
        userName: booking.user.firstName,
        message: `Driver Assigned: Booking ${booking.bookingNo} (${booking.pickup.split(" - ")[0]} to ${booking.drop.split(" - ")[0]}). Driver: ${driverName} (${driverPhone}), Cab No: ${vehicleNo}. Cab is dispatched!`,
      });
    }

    // Also notify passenger if provided
    if (booking.passengerPhone) {
      await sendWhatsAppText({
        to: booking.passengerPhone,
        userName: booking.passengerName,
        message: `Cab & Driver Assigned for trip ${booking.bookingNo}! Driver: ${driverName} (${driverPhone}), Vehicle No: ${vehicleNo}. Driver will call you shortly before pickup. Have a safe travel!`,
      });
    }

    return NextResponse.json({ success: true, status: updated.status });
  } catch (error) {
    console.error("POST /api/admin/bookings/[id]/assign-driver error:", error);
    return NextResponse.json({ error: "Failed to assign driver." }, { status: 500 });
  }
}