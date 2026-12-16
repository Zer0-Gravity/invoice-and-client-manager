import { Prisma } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";
import toast from "react-hot-toast";

export const uploadAvatar = async (file: File): Promise<string> => {
  //Perform data fetching to the api router
  const avt = await fetch("/api/upload_image", { method: "POST" }).then((avt) =>
    avt.json(),
  );

  const { signature, apiKey, cloudName, ...signed } = avt;

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", apiKey);
  form.append("signature", signature);
  Object.entries(signed).forEach(([c, v]) => form.append(c, String(v)));

  //Send the image data to Cloudinary
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: form,
    },
  );

  //Get the respond from cloudinary
  const data = await res.json();
  if (!res.ok) return toast.error(data.error?.message ?? "Upload failed");

  return data.secure_url as string;
};

export const formattedNumber = (value: number, currency: string) => {
  const formatVal = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: `${currency}`,
  }).format(value);

  return formatVal;
};

export const formatInvoice = (n: number) => [
  `INV-${String(n).padStart(3, "0")}`,
];

//Get exchange rate from frankfurter api
export const getRate = async (base: string): Promise<Record<string, number>> => {
  const res = await fetch(
    `https://api.frankfurter.dev/v1/latest?base=${base}`,
    { next: { revalidate: 60 * 60 } }, //Cache after 1 hour
  );

  if (!res.ok) throw new Error("Failed to fetch Api");
  const data = await res.json();
  return { ...data.rates, [base]: 1 }; //Base x Foreign
};

export const sumInvoiceAmount = async (
  where: Prisma.InvoiceWhereInput,
  rates: Record<string, number>,
) => {
  const grouped = await prisma.invoice.groupBy({
    by: ["currency"],
    where,
    _sum: {
      total: true,
    },
  });

  const sum = grouped.reduce((acc, curr) => {
    const rate = rates[curr.currency];

    if (!rate) {
      console.error(`No rate found for currency: ${curr.currency}`);
      return acc;
    }

    return acc + Number(curr._sum.total ?? 0) / rate;
  }, 0);

  return Math.round(sum * 100) / 100; //Round to 2 decimal places
};


//Revenue calculation
export const getRevenueStats = async (userId: string, currency: string) => {
    const rates = await getRate(currency)

    const now = new Date();
    const monthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    );
    const nextMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
    );

    const [overall, outstanding, overdue, thisMonth] = await Promise.all([
      // Overall revenue amount
      sumInvoiceAmount({ userId, status: "PAID" }, rates),

      // Outstanding invoices not paid yet include overdue
      sumInvoiceAmount({ userId, status: { in: ["SENT", "OVERDUE"] } }, rates),

      //Overdue invoices amount
      sumInvoiceAmount(
        {
          userId,
          OR: [{ status: "OVERDUE" }, { status: "SENT", dueDate: { lt: now } }],
        },
        rates,
      ),

      //This month revenue amount
      sumInvoiceAmount(
        {
          userId,
          status: "PAID",
          issueDate: { gte: monthStart, lt: nextMonth },
        },
        rates,
      ),
    ]);

    return { overall, outstanding, overdue, thisMonth };
  };