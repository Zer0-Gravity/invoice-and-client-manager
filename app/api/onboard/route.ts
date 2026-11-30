import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        return NextResponse.json({ messages: "Unauthorized", status: 401 });
    }

    const dataOnboard = await prisma.user.findUnique({
        where: { id: session?.user.id },
        select: { onboard: true },
    });

    if (!dataOnboard) {
        return NextResponse.json({
            message: "No user data found",
            status: 404,
        });
    }

    return NextResponse.json(dataOnboard);
}
