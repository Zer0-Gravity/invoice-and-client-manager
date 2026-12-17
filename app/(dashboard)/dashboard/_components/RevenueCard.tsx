import { formattedNumber, getRevenueStats } from "@/utils/helpers";
import { cards } from "@/utils/json";

interface RevenueProps {
  userId: string;
  currency: string;
}

export async function RevenueCard({ userId, currency }: RevenueProps) {
  const revenue = await getRevenueStats(userId, currency);
const format = new Intl.NumberFormat("en-US", {style: "currency", currency})

  return (
    <div className="flex w-full gap-2">
      {cards.map((card, index) => (
        <div key={index} className="h-[80px] flex-1 rounded-[10px] flex flex-col gap-2 bg-card p-2">
          <div className="flex justify-between">
            <h2 className="text-[14px] text-muted-foreground">{card.label}</h2>
            <card.Icon size={16} className={card.color} />
          </div>
          <h1 className={`text-[25px] font-bold ${card.color}`}>
            {format.format(revenue[card.key])}
          </h1>
        </div>
      ))}
    </div>
  );
}
