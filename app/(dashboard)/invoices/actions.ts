"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import toast from "react-hot-toast";
import { invoiceOutput } from "./_components/NewInvoice";
import { StatusInvoice } from "@/app/generated/prisma/enums";
import { invoiceOutputEdit } from "./_components/EditInvoices";
import { redirect } from "next/navigation";
import { Resend } from "resend";
import { DocumentProps, renderToBuffer } from "@react-pdf/renderer";
import MyDocument from "@/components/custom-ui/SaveToPDF";
import React from "react";
import { formatInvoice } from "@/utils/helpers";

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

export async function sendInvoice(data: invoiceOutput, status: string) {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        throw new Error("Unauthorized action");
    }

    //Get the client database
    const client = await prisma.client.findUnique({
        where: { id: data.clientId },
    });

    if (!client) {
        throw new Error("No client found in the database");
    }

    //Summaries all item price
    const subTotal = data.items.reduce((acc, cur) => {
        return acc + Number(cur.quantity) * Number(cur.price);
    }, 0);

    //Calculate the price amount based on the discount, and tax
    const discountAmount = subTotal * (data.discount / 100);
    const discountPrice = subTotal - discountAmount;
    const taxAmount = discountPrice * (data.tax / 100);
    const total = discountPrice + taxAmount;

    const resend = new Resend(process.env.RESEND_API_KEY);

    try {
        //Get the initial number from the user model
        const user = await prisma.user.update({
            where: { id: session.user.id },
            data: { invoiceNextNumber: { increment: 1 } },
            select: { invoiceNextNumber: true },
        });

        // Save new invoice into the database
        const invoice = await prisma.invoice.create({
            data: {
                userId: session.user.id,
                number: user.invoiceNextNumber - 1,
                clientName: client?.businessName,
                clientEmail: client.email,
                clientAddress: client.address ?? "",
                clientId: data.clientId,
                total,
                subTotal,
                currency: data.currency,
                status: status
                    ? (status as StatusInvoice)
                    : StatusInvoice.DRAFT,
                dueDate: data.dueDate,
                issueDate: data.issueDate,
                tax: data.tax,
                discount: data.discount,
                notes: data.note,
                items: {
                    createMany: {
                        data: data.items.map((data) => ({
                            detail: data.detail,
                            quantity: Number(data.quantity),
                            price: Number(data.price),
                            total: data.quantity * data.price,
                        })),
                    },
                },
            },
            include: { items: true },
        });

        //If the status are SENT use Resend to send the invoices
        if (status === StatusInvoice.SENT) {
            try {
                //Get the pdf format using react pdf renderer
                const pdfBuffer = await renderToBuffer(
                    React.createElement(MyDocument, {
                        invoiceDb: invoice,
                        user: session.user,
                    }) as React.ReactElement<DocumentProps>,
                );

                //Send the email via Resend
                const { error } = await resend.emails.send({
                    from: `Billing <onboarding@resend.dev>`,
                    to: [invoice.clientEmail],
                    subject: `Invoice #${formatInvoice(invoice.number)}`,
                    html: `<p>Hi ${invoice.clientName},</p>
                           <p>Here are your invoice from our latest deal</p>
                           <p>Thank you</p>`,
                    //Put an pdf attachment based on the pdfBuffer
                    attachments: [
                        {
                            filename: `Invoice-${formatInvoice(invoice.number)}.pdf`,
                            content: pdfBuffer,
                        },
                    ],
                });

                if (error) throw new Error(error?.message);
            } catch (error) {
                console.log("Invoice saved but email not: ", error);
                return {
                    success: true,
                    emailSent: false,
                    error: "Invoice saved, but email could not be sent",
                };
            }
        }

        return { success: true, emailSent: status === StatusInvoice.SENT };
    } catch (error) {
        if (error instanceof Error) {
            console.error("Sending invoice to database error: ", error);

            return {
                success: false,
                emailSent: false,
                error:
                    error instanceof Error
                        ? error.message
                        : "Internal server error",
            };
        }
    }
}

export async function updateDraft(data: invoiceOutputEdit, status: string) {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        redirect("/login");
    }

    //Summaries all item price
    const subTotal = data.items.reduce((acc, cur) => {
        return acc + Number(cur.quantity) * Number(cur.price);
    }, 0);

    //Calculate the price amount based on the discount, and tax
    const discountAmount = subTotal * (data.discount / 100);
    const discountPrice = subTotal - discountAmount;
    const taxAmount = discountPrice * (data.tax / 100);
    const total = discountPrice + taxAmount;

    try {
        await prisma.invoice.update({
            where: { id: data.id, userId: session.user.id },
            data: {
                clientId: data.clientId,
                dueDate: data.dueDate,
                issueDate: data.issueDate,
                currency: data.currency,
                tax: data.tax,
                discount: data.discount,
                notes: data.note,
                status: status
                    ? (status as StatusInvoice)
                    : StatusInvoice.DRAFT,
                subTotal,
                total,
                items: {
                    deleteMany: {},
                    createMany: {
                        data: data.items.map((item) => ({
                            detail: item.detail,
                            quantity: item.quantity,
                            price: item.price,
                            total: item.quantity * item.price,
                        })),
                    },
                },
            },
        });
    } catch (error) {
        if (error instanceof Error) {
            console.log(error.message);
        }
    }

    revalidatePath("/invoices");
}

export async function deleteInvoice(ids: string[]) {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        throw new Error("Unauthorized");
    }

    try {
        await prisma.invoice.deleteMany({
            where: { userId: session.user.id, id: { in: ids } },
        });
    } catch (error) {
        if (error instanceof Error) {
            console.log(error.message);
        }
    }

    revalidatePath("/invoices");
}
