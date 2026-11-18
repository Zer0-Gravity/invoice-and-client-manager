import PageWrapper from "@/components/custom-ui/PageWrapper";
import InvoiceTable from "./_components/InvoiceTable";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { columns } from "./_components/columns";

export const instant = false;

export default async function Invoices() {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) return;

    const invoicesDB = await prisma.invoice.findMany({
        where: { userId: session.user.id as string },
    });

    const data = invoicesDB.map((d) => ({
        id: d.id,
        invoiceId: d.number,
        name: d.clientName,
        dueDate: d.dueDate,
        dateIssued: d.issueDate,
        value: d.total,
        status: d.status,
        currency: d.currency,
    }));

    return (
        <PageWrapper>
            <InvoiceTable columns={columns} data={data} />
        </PageWrapper>
    );
}
