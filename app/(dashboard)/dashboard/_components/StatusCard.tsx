import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { STATUSES } from "@/utils/json";
import { UsersRound } from "lucide-react";
import { headers } from "next/headers";

export default async function StatusCard() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return (
      <div>
        <h1>Unathourized</h1>
      </div>
    );
  }

  const [grouped, clientCount] = await Promise.all([
    prisma.invoice.groupBy({
      by: "status",
      where: { userId: session.user.id },
      _count: { _all: true },
    }),

    prisma.client.count({ where: { userId: session.user.id } }),
  ]);

  const rows = STATUSES.map((status) => ({
    ...status,
    count: grouped.find((g) => g.status === status.key)?._count._all ?? 0,
  }));

  const total = grouped.reduce((sum, g) => sum + g._count._all, 0);

  return (
    <div className="status w-[450px] h-[250px] bg-card rounded-[10px] p-2">
      <div className="flex justify-between">
        <p className="text-[20px] font-semibold">Client</p>
        <div className="flex gap-2 items-center">
          <UsersRound size={14} /> <p className="text-[14px]">{`${clientCount} ${clientCount === 1 ? "Client" : "Clients"}`}</p>
        </div>
      </div>

      <h1 className="font-bold text-[30px]">{total}</h1>
      <p>Invoices</p>

      <div className="my-2 flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted">
        {rows
          .filter((row) => row.count > 0)
          .map((row) => (
            <div
              key={row.key}
              className={row.bg}
              style={{ flexGrow: row.count, flexBasis: 0 }}
            />
          ))}
      </div>

      <ul className="space-y-1">
        {rows.map((row) => (
          <li key={row.key} className="flex items-center justify-between">
            <span className={`flex items-center gap-2 ${row.text} font-semibold`}>
              <span className={`size-2 rounded-full ${row.bg}`} />
              {row.label}
            </span>
            <span className="font-semibold">{row.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
