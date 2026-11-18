import LineChartComp from "./_components/LineChart";
import BarChartComp from "./_components/BarChart";
import PageWrapper from "@/components/custom-ui/PageWrapper";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import prisma from "@/lib/prisma";
import { format } from "date-fns";
import { StatusStyle } from "@/utils/json";
import { StatusInvoice } from "@/app/generated/prisma/client";
import { PackageOpen } from "lucide-react";

export const instant = false;

export default async function Dashboard() {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) return;

    //Update the database that already past the due date
    await prisma.invoice.updateMany({
        where: {
            userId: session.user.id,
            dueDate: { lt: new Date() },
            status: "SENT",
        },
        data: { status: "OVERDUE" },
    });

    const currency = session.user.defaultCurrency ?? "USD";

    const clientDb = await prisma.client.findMany({
        where: { userId: session.user.id },
        include: {
            invoices: { select: { total: true, status: true, currency: true } },
        },
    });

    const invoiceDb = await prisma.invoice.findMany({
        where: { userId: session.user.id, status: "OVERDUE" },
    });

    //Get exchange rate from frankfurter api
    const getRate = async (base: string): Promise<Record<string, number>> => {
        const res = await fetch(
            `https://api.frankfurter.dev/v1/latest?base=${base}`,
            { next: { revalidate: 60 * 60 } }, //Cache after 1 hour
        );

        if (!res.ok) throw new Error("Failed to fetch Api");
        const data = await res.json();
        return { ...data.rates, [base]: 1 }; //Base x Foreign
    };

    const rates = await getRate(currency as string);

    //Group data by the currency and paid status
    const grouped = await prisma.invoice.groupBy({
        by: ["currency"],
        where: { userId: session.user.id, status: "PAID" },
        _sum: { total: true },
    });

    const totalRevenue = Math.round(
        grouped.reduce((acc, cur) => {
            const amount = cur._sum.total ?? 0;
            const rate = rates[cur.currency]; //Target the rate
            if (!rate) return acc; //Skip if there unknown currency
            return acc + amount / rate; //Calculate the currency
        }, 0),
    );

    const MONTHS = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
    ];

    //Get the current full year
    const year = new Date().getUTCFullYear();

    //Scope the database into the full this year range report
    const paidInvoicesYearDatabase = await prisma.invoice.findMany({
        where: {
            userId: session.user.id,
            status: "PAID",
            issueDate: {
                gte: new Date(Date.UTC(year, 0, 1)), //Get the data based on the date equal or greater than 2026 january
                lt: new Date(Date.UTC(year + 1, 0, 1)), //Don't include the data beyond January next year
            },
        },
        select: { total: true, issueDate: true, currency: true },
    });

    const monthlyTotal = new Array(12).fill(0); //Make total 12 array without value

    //Calculate the total based on the rates
    for (const inv of paidInvoicesYearDatabase) {
        const rate = rates[inv.currency];
        if (!rate) continue;
        monthlyTotal[inv.issueDate.getUTCMonth()] += inv.total / rate;
    }

    const chartData = MONTHS.map((month, i) => ({
        month,
        revenue: Math.round(monthlyTotal[i]),
    }));

    const statusCount = await prisma.invoice.groupBy({
        by: ["status"],
        where: { userId: session.user.id },
        _count: { status: true },
    });

    const countMapStatus = Object.fromEntries(
        statusCount.map((s) => [s.status, s._count.status]),
    );

    const barChartData = Object.values(StatusInvoice).map((status) => ({
        status,
        value: countMapStatus[status] ?? 0,
    }));

    return (
        <PageWrapper>
            <section className="p-5 flex h-full justify-center overflow-y-auto scroll-none">
                <div className="dash-grid h-full">
                    <LineChartComp data={chartData} currency={currency} />
                    <BarChartComp data={barChartData} />
                    <div className="client">
                        <p className="text-muted-foreground">Client</p>
                        <p className="font-extrabold text-[25px]">
                            {clientDb.length}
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
                                currency: `${currency}`,
                            }).format(totalRevenue)}
                        </p>
                    </div>
                    <div className="attention h-full min-h-125 overflow-hidden">
                        <p className="font-medium mb-3">Need Attention</p>

                        <div className="overflow-y-auto min-h-0 h-full flex flex-col gap-2 scroll-none">
                            {invoiceDb.length !== 0 ? (
                                invoiceDb.map((inv) => {
                                    const status = StatusStyle[inv.status]; //Set the status Style

                                    return (
                                        <div
                                            key={inv.id}
                                            className="h-15 flex justify-between items-center bg-base p-2 rounded-md"
                                        >
                                            <p className="font-bold">
                                                {inv.clientName}
                                            </p>
                                            <p className="text-muted-foreground">
                                                {format(inv.dueDate, "PPP")}
                                            </p>
                                            <p className="font-bold">
                                                {new Intl.NumberFormat(
                                                    "en-US",
                                                    {
                                                        style: "currency",
                                                        currency: `${inv.currency}`,
                                                    },
                                                ).format(inv.total)}
                                            </p>
                                            <p
                                                style={{
                                                    backgroundColor: `${status.color}50`,
                                                    fontSize: "12px",
                                                    padding: "8px",
                                                    borderColor: `${status.color}`,
                                                    color: `${status.color}`,
                                                }}
                                                className="rounded-full border font-semibold"
                                            >
                                                {status.label.slice(0, 1) +
                                                    status.label
                                                        .slice(1)
                                                        .toLowerCase()}
                                            </p>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="border rounded-md flex items-center justify-center gap-3 h-20 border-muted-foreground">
                                    <PackageOpen />
                                    <h1>Is empty here, no overdue invoices</h1>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="top h-full min-h-125 overflow-hidden">
                        <p className="font-medium mb-2">Top Client</p>

                        <div className="overflow-y-auto min-h-0 h-full scroll-none flex flex-col gap-2">
                            {clientDb
                                //Filter client based their invoices status
                                .filter((client) =>
                                    client.invoices.some(
                                        (data) => data.status === "PAID",
                                    ),
                                )
                                //Pre calculate the array total and make it array copt
                                .map((data) => ({
                                    ...data,
                                    totalClientHasPaid: data.invoices.reduce(
                                        (acc, cur) => acc + cur.total,
                                        0,
                                    ),
                                }))
                                //Short based on their higher value
                                .sort(
                                    (a, b) =>
                                        b.invoices.length - a.invoices.length,
                                )
                                //display the data
                                .map((data) => {
                                    const invCurrency =
                                        data.invoices[0].currency;

                                    return (
                                        <div
                                            key={data.id}
                                            className="h-15 flex justify-between bg-base p-2 items-center rounded-md"
                                        >
                                            <div>
                                                <h1 className="font-bold">
                                                    {data.businessName}
                                                </h1>
                                                <p className="text-muted-foreground text-[14px]">
                                                    {data.email}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[14px] text-muted-foreground">{`Total invoices: ${data.invoices.length}`}</p>
                                                <p className="font-bold">
                                                    {new Intl.NumberFormat(
                                                        "en-US",
                                                        {
                                                            style: "currency",
                                                            currency: `${invCurrency}`,
                                                        },
                                                    ).format(
                                                        data.totalClientHasPaid,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                </div>
            </section>
        </PageWrapper>
    );
}
