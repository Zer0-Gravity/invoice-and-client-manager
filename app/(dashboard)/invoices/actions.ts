"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import toast from "react-hot-toast";
import { ItemsRow } from "./_components/NewInvoice";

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

export async function sendInvoice(
    clientId: string,
    dueDate: Date,
    issueDate: Date,
    tax: number,
    discount: number,
    currencySelect: string,
    items: ItemsRow[],
    notes: string,
) {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        throw new Error("Unauthorized action");
    }

    //Get the client database
    const client = await prisma.client.findUnique({ where: { id: clientId } });

    if (!client) {
        throw new Error("No client found in the database");
    }

    //Summaries all item price
    const subTotal = items.reduce((acc, cur) => {
        return acc + cur.total;
    }, 0);

    //Calculate the price amount based on the discount, and tax
    const discountAmount = subTotal * (discount / 100);
    const discountPrice = subTotal - discountAmount;
    const taxAmount = discountPrice * (tax / 100);
    const total = discountPrice + taxAmount;

    try {
        //Get the initial number from the user model
        const user = await prisma.user.update({
            where: { id: session.user.id },
            data: { invoiceNextNumber: { increment: 1 } },
            select: { invoiceNextNumber: true },
        });

        await prisma.invoice.create({
            data: {
                userId: session.user.id,
                number: user.invoiceNextNumber - 1,
                clientName: client?.businessName,
                clientEmail: client.email,
                clientAddress: client.address ?? "",
                currency: currencySelect
                    ? currencySelect
                    : (session.user.defaultCurrency ?? ""),
                status: "SENT",
                clientId,
                tax,
                discount,
                dueDate,
                issueDate,
                subTotal,
                total,
                notes,
                items: {
                    createMany: {
                        data: items.map((data) => ({
                            id: data.id,
                            detail: data.detail,
                            quantity: Number(data.quantity),
                            price: Number(data.price),
                            total: data.total,
                        })),
                    },
                },
            },
        });
    } catch (error) {
        if (error instanceof Error) {
            console.error("Send Invoice: ", error);

            return {
                success: false,
                error:
                    error instanceof Error
                        ? error.message
                        : "Internal server error",
            };
        }
    }
}
