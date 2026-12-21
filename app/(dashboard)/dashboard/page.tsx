import LineChartComp from "./_components/LineChart";
import PageWrapper from "@/components/custom-ui/PageWrapper";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import prisma from "@/lib/prisma";
import { differenceInCalendarDays, format } from "date-fns";
import { RevenueCard } from "./_components/RevenueCard";
import StatusCard from "./_components/StatusCard";
import NeedAttention from "./_components/Table/NeedAttention";
import { columns } from "./_components/Table/ColumnNeed";
import { getRate } from "@/utils/revenue";
import TopClients from "./_components/Table/TopClients";
import { columnsTop } from "./_components/Table/ColumnTop";
import Link from "next/link";
import { ReceiptText, UserRound } from "lucide-react";
import NewClient from "@/components/custom-ui/NewClient";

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
  const userId = session.user.id;

  const [invoices, clients] = await Promise.all([
    prisma.invoice.findMany({
      where: { userId, status: "OVERDUE" },
      select: { clientName: true, dueDate: true, currency: true, total: true },
      orderBy: { dueDate: "asc" },
    }),

    prisma.client.findMany({
      where: { userId },
      select: {
        businessName: true,
        email: true,
        invoices: {
          where: { status: "PAID" },
          select: { total: true, currency: true },
        },
      },
    }),
  ]);

  const rates = await getRate(currency);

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

  //Graph//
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

  //Get the sanitized data for the table attention
  const invoicesData = invoices.map((inv) => ({
    ...inv,
    overdueBy: Math.max(0, differenceInCalendarDays(new Date(), inv.dueDate)),
  }));

  //Get the sanitized data for top client
  const topClients = clients
    .flatMap((client) => {
      const byCurrency: Record<string, { count: number; total: number }> = {};

      for (const i of client.invoices) {
        byCurrency[i.currency] ??= { count: 0, total: 0 };
        byCurrency[i.currency].count += 1;
        byCurrency[i.currency].total += Number(i.total);
      }

      return Object.entries(byCurrency).map(([currency, { count, total }]) => ({
        clientName: client.businessName,
        clientEmail: client.email,
        invoiceTotal: count,
        total,
        currency,
      }));
    })
    .sort((a, b) => b.invoiceTotal - a.invoiceTotal)
    .slice(0, 5);

  return (
    <PageWrapper>
      <section className="p-5 flex h-full justify-center overflow-y-auto scroll-none">
        <div className="h-full space-y-2">
          <div className="flex gap-2 items-center">
            <NewClient />
            <Link
              href={"/invoices/new"}
              className="bg-primary p-2 rounded-[10px] flex gap-2 items-center active:scale-98"
            >
              <ReceiptText size={16} className="text-foreground-primary"/>{" "}
              <p className="text-[14px] text-foreground-primary">Create Invoce</p>
            </Link>
          </div>
          <RevenueCard userId={session.user.id} currency={currency} />
          <div className="flex gap-2 items-center">
            <LineChartComp data={chartData} currency={currency} />
            <StatusCard />
          </div>

          <div className="flex gap-2">
            <div className="attention h-fit overflow-hidden bg-card p-2 flex-2 rounded-[10px]">
              <p className="font-medium mb-3">Need Attention</p>
              <NeedAttention columns={columns} data={invoicesData} />
            </div>
            <div className="top h-fit overflow-hidden bg-card p-2 flex-1 rounded-[10px]">
              <p className="font-medium mb-2">Top Client</p>
              <TopClients columns={columnsTop} data={topClients} />
            </div>
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
