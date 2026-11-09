import PageWrapper from "@/components/custom-ui/PageWrapper";
import NewInvoice from "../_components/NewInvoice";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export const instant = false;

export default async function NewInvoices() {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) return;

    const clientDB = await prisma.client.findMany({
        where: { userId: session.user.id },
    });

    const currency = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { defaultCurrency: true },
    });

    if (!clientDB) return;

    return (
        <PageWrapper>
            <NewInvoice
                clientDB={clientDB}
                defCurrency={currency?.defaultCurrency}
            />
        </PageWrapper>
    );
}
