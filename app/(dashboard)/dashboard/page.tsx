import LineChartComp from "./_components/LineChart";
import BarChartComp from "./_components/BarChart";
import PageWrapper from "@/components/custom-ui/PageWrapper";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import prisma from "@/lib/prisma";
import { differenceInCalendarDays, format } from "date-fns";
import { cards, StatusStyle } from "@/utils/json";
import { StatusInvoice } from "@/app/generated/prisma/client";
import { PackageOpen, TrendingUp, UsersRound } from "lucide-react";
import { formattedNumber, getRate, sumInvoiceAmount } from "@/utils/helpers";
import { RevenueCard } from "./_components/RevenueCard";
import StatusCard from "./_components/StatusCard";
import NeedAttention from "./_components/Table/NeedAttention";
import { columns } from "./_components/Table/ColumnNeed";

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

  const clientDb = await prisma.client.findMany({
    where: { userId: session.user.id },
    include: {
      invoices: { select: { total: true, status: true, currency: true } },
    },
  });

  const [invoices] = await Promise.all([
    prisma.invoice.findMany({
      where: { userId, status: "OVERDUE" },
      select: { clientName: true, dueDate: true, currency: true, total: true },
      orderBy: {dueDate: "asc"}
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


  //Get the sanitized data for the column need attention
  const invoicesData = invoices.map((inv) => ({
    ...inv,
    overdueBy: Math.max(0, differenceInCalendarDays(new Date(), inv.dueDate))
  }))

  return (
    <PageWrapper>
      <section className="p-5 flex h-full justify-center overflow-y-auto scroll-none">
        <div className="h-full space-y-2">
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
            <div className="top h-full min-h-125 overflow-hidden bg-card p-2 flex-1">
              <p className="font-medium mb-2">Top Client</p>

              <div className="overflow-y-auto min-h-0 h-full scroll-none flex flex-col gap-2">
                {clientDb
                  //Filter client based their invoices status
                  .filter((client) =>
                    client.invoices.some((data) => data.status === "PAID"),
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
                  .sort((a, b) => b.invoices.length - a.invoices.length)
                  //display the data
                  .map((data) => {
                    const invCurrency = data.invoices[0].currency;

                    return (
                      <div
                        key={data.id}
                        className="h-15 flex justify-between bg-base p-2 items-center rounded-md"
                      >
                        <div>
                          <h1 className="font-bold">{data.businessName}</h1>
                          <p className="text-muted-foreground text-[14px]">
                            {data.email}
                          </p>
                        </div>
                        <div>
                          <p className="text-[14px] text-muted-foreground">{`Total invoices: ${data.invoices.length}`}</p>
                          <p className="font-bold">
                            {formattedNumber(
                              data.totalClientHasPaid,
                              invCurrency,
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
