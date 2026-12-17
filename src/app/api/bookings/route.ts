import { NextRequest, NextResponse } from "next/server";
import { TripType } from "@prisma/client";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppText } from "@/lib/whatsapp";

function parseTripType(raw: unknown): TripType {
  const val = typeof raw === "string" ? raw.toUpperCase() : "";
  if (
    val === "ONE_WAY" ||
    val === "ROUND_TRIP" ||
    val === "LOCAL" ||
    val === "AIRPORT"
  ) {
    return val;
  }
  return "ONE_WAY";
}

export async function GET(req: NextRequest) {
  try {
    const user = await requirePortalUser("AGENT");
    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status")?.toUpperCase();

    const bookings = await prisma.booking.findMany({
      where: {
        userId: user.id,
        ...(statusParam && statusParam !== "ALL"
          ? { status: statusParam as never }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        vehicleType: {
          select: { name: true, modelsLabel: true, seats: true, isAc: true },
        },
        invoices: {
          select: { id: true, invoiceNo: true, gstAmount: true, pdfUrl: true },
        },
        cancellation: true,
      },
    });

    return NextResponse.json({ bookings }, { status: 200 });
  } catch (error) {
    console.error("GET /api/bookings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requirePortalUser("AGENT");
    const body = await req.json();

    const vehicleTypeId =
      typeof body.vehicleTypeId === "string" ? body.vehicleTypeId.trim() : "";
    const fromCity =
      typeof body.fromCity === "string" ? body.fromCity.trim() : "";
    const toCity =
      typeof body.toCity === "string" ? body.toCity.trim() : "";
    const pickupAddress =
      typeof body.pickupAddress === "string" ? body.pickupAddress.trim() : "";
    const dropAddress =
      typeof body.dropAddress === "string" ? body.dropAddress.trim() : "";
    const passengerName =
      typeof body.passengerName === "string" ? body.passengerName.trim() : "";
    const passengerPhone =
      typeof body.passengerPhone === "string"
        ? body.passengerPhone.trim()
        : "";
    const passengerEmail =
      typeof body.passengerEmail === "string" && body.passengerEmail.trim()
        ? body.passengerEmail.trim()
        : null;
    const passengerCount = Math.max(
      1,
      parseInt(String(body.passengerCount ?? 1), 10) || 1,
    );

    if (
      !vehicleTypeId ||
      !fromCity ||
      !toCity ||
      !pickupAddress ||
      !dropAddress ||
      !passengerName ||
      !passengerPhone
    ) {
      return NextResponse.json(
        {
          error:
            "Pickup address, drop address, passenger name, and mobile are required.",
        },
        { status: 400 },
      );
    }

    const baseFarePaise = Math.round(Number(body.baseFareRupees || 0) * 100);
    const taxesPaise = Math.round(Number(body.taxesRupees || 0) * 100);
    const markupPaise = Math.max(
      0,
      Math.round(Number(body.markupRupees || 0) * 100),
    );
    // Agent pays B2B net (baseFare + taxes); customer quote = total + markup
    const totalPaise = baseFarePaise + taxesPaise;

    if (baseFarePaise <= 0 || totalPaise <= 0) {
      return NextResponse.json(
        { error: "Invalid fare amount." },
        { status: 400 },
      );
    }

    const pickupDateStr =
      typeof body.pickupDate === "string" && body.pickupDate
        ? body.pickupDate
        : new Date(Date.now() + 24 * 60 * 60 * 1000)
            .toISOString()
            .slice(0, 10);
    const pickupTimeStr =
      typeof body.pickupTime === "string" && body.pickupTime
        ? body.pickupTime
        : "10:00";
    const parsedPickup = new Date(`${pickupDateStr}T${pickupTimeStr}:00`);
    const pickupTime = Number.isNaN(parsedPickup.getTime())
      ? new Date()
      : parsedPickup;

    const tripType = parseTripType(body.tripType);
    const randSuffix = Math.floor(100000 + Math.random() * 900000);
    const bookingNo = `B2B-${randSuffix}`;
    const invoiceNo = `INV-${new Date().getFullYear()}-${randSuffix}`;

    const result = await prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({
        where: { userId: user.id },
      });

      if (!wallet || wallet.balance < totalPaise) {
        throw new Error("INSUFFICIENT_WALLET");
      }

      const updatedWallet = await tx.wallet.update({
        where: { id: wallet.id },
        data: { balance: { decrement: totalPaise } },
      });

      const booking = await tx.booking.create({
        data: {
          bookingNo,
          userId: user.id,
          vehicleTypeId,
          tripType,
          pickup: `${fromCity} - ${pickupAddress}`,
          drop: `${toCity} - ${dropAddress}`,
          pickupTime,
          passengerName,
          passengerPhone,
          passengerEmail,
          passengerCount,
          baseFare: baseFarePaise,
          taxes: taxesPaise,
          markup: markupPaise,
          total: totalPaise,
          status: "CONFIRMED",
        },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: "DEBIT",
          amount: totalPaise,
          refId: booking.bookingNo,
          balanceAfter: updatedWallet.balance,
        },
      });

      await tx.payment.create({
        data: {
          bookingId: booking.id,
          gateway: "WALLET",
          gatewayTxnId: `WLT-${booking.bookingNo}`,
          amount: totalPaise,
          status: "SUCCESS",
        },
      });

      const invoice = await tx.invoice.create({
        data: {
          bookingId: booking.id,
          invoiceNo,
          gstAmount: Math.round(baseFarePaise * 0.05),
        },
      });

      return { booking, invoice };
    });

    // Send WhatsApp booking confirmation after database transaction succeeds
    const agent = await prisma.user.findUnique({
      where: { id: user.id },
      select: { firstName: true, mobile: true, companyName: true },
    });

    const totalRupees = Math.round(totalPaise / 100).toLocaleString("en-IN");
    const formattedPickup = pickupTime.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    if (agent?.mobile) {
      await sendWhatsAppText({
        to: agent.mobile,
        message:
          `B2B CAB Booking Confirmed: ${result.booking.bookingNo} (${fromCity} → ${toCity}) on ${formattedPickup}. ` +
          `Passenger: ${passengerName} (${passengerPhone}). Net Paid: ₹${totalRupees}.`,
      });
    }

    if (process.env.ADMIN_WHATSAPP_NUMBER) {
      await sendWhatsAppText({
        to: process.env.ADMIN_WHATSAPP_NUMBER,
        message:
          `New B2B Booking: ${result.booking.bookingNo} by ${agent?.companyName || agent?.firstName || "Agent"} ` +
          `(${fromCity} → ${toCity} on ${formattedPickup}). Amount: ₹${totalRupees}.`,
      });
    }

    return NextResponse.json(result, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "INSUFFICIENT_WALLET") {
      return NextResponse.json(
        {
          error:
            "Insufficient wallet balance. Please recharge your wallet first.",
        },
        { status: 402 },
      );
    }

    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "Failed to create booking." },
      { status: 500 },
    );
  }
}