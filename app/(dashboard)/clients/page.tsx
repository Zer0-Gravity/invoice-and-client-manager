import PageWrapper from "@/components/custom-ui/PageWrapper";
import ClientTable from "./_components/ClientTable";
import { columns } from "./_components/columns";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

export const instant = false;

export default async function Clients() {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) return;

    const clientDb = await prisma.client.findMany({
        where: { userId: session.user.id },
        include: { _count: { select: { invoices: true } } },
    });

    const data = clientDb.map((d) => ({
        id: d.id,
        businessName: d.businessName,
        contactPerson: d.contactName ?? "",
        email: d.email,
        phone: d.phone ?? "",
        address: d.address ?? "",
        invoices: d._count.invoices,
    }));

    if (!data) notFound();

    return (
        <PageWrapper>
            <ClientTable data={data} columns={columns} />
        </PageWrapper>
    );
}
