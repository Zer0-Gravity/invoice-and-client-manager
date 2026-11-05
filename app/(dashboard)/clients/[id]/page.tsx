import PageWrapper from "@/components/custom-ui/PageWrapper";
import prisma from "@/lib/prisma";
import ClientDetails from "../_components/ClientDetails";

export const instant = false;

export default async function Details({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    const clientDb = await prisma.client.findUnique({
        where: { id },
        include: { invoices: true },
    });

    if (!clientDb) return <div>No client database found</div>;

    return (
        <PageWrapper>
            <ClientDetails database={clientDb} />
        </PageWrapper>
    );
}
