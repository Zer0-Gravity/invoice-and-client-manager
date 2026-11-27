"use server";

import { FormData } from "@/components/custom-ui/NewClient";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

export async function handleNewClient(data: FormData) {
    try {
        const session = await auth.api.getSession({ headers: await headers() });

        if (!session) return;

        await prisma.client.create({
            data: {
                userId: session.user.id,
                businessName: data.name,
                contactName: data.contactPerson,
                email: data.email,
                address: data.address,
                phone: data.phone,
            },
        });
    } catch (error) {
        if (error instanceof Error) {
            console.log(error.message);
        } else {
            console.log(String(error));
        }
    } finally {
        revalidatePath("/clients");
    }
}

export async function deleteClient(ids: string[]) {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        throw new Error("Unauthorized");
    }

    try {
        await prisma.client.deleteMany({
            where: { userId: session.user.id, id: { in: ids } },
        });

        revalidatePath("/clients")
    } catch (error) {
        if (error instanceof Error) {
            console.log(error.message);
        } else {
            console.log(String(error));
        }
    }
}
