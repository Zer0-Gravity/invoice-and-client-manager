"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import toast from "react-hot-toast";

export async function updateStatus(id: string) {
    try {
        await prisma.invoice.update({
            where: { id },
            data: { status: "PAID" },
        });
    } catch (error) {
        if (error instanceof Error) {
            toast.error(error.message);
        } else {
            toast.error(String(error));
        }
    }

    revalidatePath("/invoices");
}
