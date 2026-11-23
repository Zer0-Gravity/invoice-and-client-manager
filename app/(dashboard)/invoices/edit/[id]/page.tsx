import PageWrapper from "@/components/custom-ui/PageWrapper";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";
import EditInvoices from "../../_components/EditInvoices";

export const instant = false;

export default async function Edit({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        return (
            <PageWrapper>
                <h1>Unauthorized</h1>
            </PageWrapper>
        );
    }

    const invoiceDb = await prisma.invoice.findUnique({
        where: { id, userId: session.user.id },
        include: { items: true },
    });

    const clientDb = await prisma.client.findMany({
        where: { userId: session.user.id },
    });

    if (!invoiceDb) {
        return (
            <PageWrapper>
                <h1>Invoice not found</h1>
            </PageWrapper>
        );
    }

    return (
        <PageWrapper>
            <EditInvoices invoiceDb={invoiceDb} clientDb={clientDb} />
        </PageWrapper>
    );
}
