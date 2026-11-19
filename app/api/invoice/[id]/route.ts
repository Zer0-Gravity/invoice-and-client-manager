import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params;

    const invoiceDB = await prisma.invoice.findUnique({
        where: { id },
        include: { items: true },
    });

    if (!invoiceDB) {
        return NextResponse.json({ message: "No invoice found", status: 404 });
    }

    return NextResponse.json(invoiceDB);
}
