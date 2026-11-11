import LineChartComp from "./_components/LineChart";
import BarChartComp from "./_components/BarChart";
import PageWrapper from "@/components/custom-ui/PageWrapper";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import prisma from "@/lib/prisma";

export const instant = false;

export default async function Dashboard() {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) return;

    const clientCount = await prisma.client.findMany({
        where: { userId: session.user.id },
    });

    const invoiceDb = await prisma.invoice.findMany({
        where: { userId: session.user.id },
    });

    const userCurrency = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { defaultCurrency: true },
    });

    const totalRevenue = invoiceDb
        .filter((inv) => inv.status === "PAID")
        .reduce((acc, cur) => acc + cur.total, 0);

    return (
        <PageWrapper>
            <section className="p-5 flex h-full justify-center overflow-y-auto scroll-none">
                <div className="dash-grid h-full">
                    <LineChartComp />
                    <BarChartComp />
                    <div className="client">
                        <p className="text-muted-foreground">Client</p>
                        <p className="font-extrabold text-[25px]">
                            {clientCount.length}
                        </p>
                    </div>
                    <div className="draft">
                        <p className="text-muted-foreground">Draft</p>
                        <p className="font-extrabold text-[25px]">
                            {
                                invoiceDb.filter(
                                    (inv) => inv.status === "DRAFT",
                                ).length
                            }
                        </p>
                    </div>
                    <div className="revenue">
                        <p className="text-muted-foreground">Total Revenue</p>
                        <p className="font-extrabold text-[25px]">
                            {new Intl.NumberFormat("en-US", {
                                style: "currency",
                                currency: `${userCurrency?.defaultCurrency ? userCurrency.defaultCurrency : "USD"}`,
                            }).format(totalRevenue)}
                        </p>
                    </div>
                    <div className="attention h-full min-h-125 overflow-hidden">
                        <p className="font-medium mb-3">Need Attention</p>

                        <div className="overflow-y-auto min-h-0 h-full flex flex-col gap-2 scroll-none">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(
                                (key) => (
                                    <div
                                        key={key}
                                        className="h-15 flex justify-between items-center bg-base p-2 rounded-md"
                                    >
                                        <p className="font-bold">Acme Corp</p>
                                        <p className="text-muted-foreground">
                                            Due 24 Oct 2026
                                        </p>
                                        <p className="font-bold">2345.0</p>
                                        <p
                                            style={{
                                                backgroundColor: `#df603550`,
                                                fontSize: "14px",
                                                padding: "8px",
                                                borderColor: "#df6035",
                                                color: "#df6035",
                                            }}
                                            className="rounded-full border"
                                        >
                                            Pending
                                        </p>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>
                    <div className="top h-full min-h-125 overflow-hidden">
                        <p className="font-medium mb-2">Top Client</p>

                        <div className="overflow-y-auto min-h-0 h-full scroll-none flex flex-col gap-2">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(
                                (key) => (
                                    <div
                                        key={key}
                                        className="h-15 flex justify-between bg-base p-2 items-center rounded-md"
                                    >
                                        <div>
                                            <h1 className="font-bold">
                                                Acme Corp
                                            </h1>
                                            <p className="text-muted-foreground text-[14px]">
                                                acme@mail.com
                                            </p>
                                        </div>
                                        <p className="font-bold">4,345,23</p>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </PageWrapper>
    );
}
