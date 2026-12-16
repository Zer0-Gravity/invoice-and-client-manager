import { CalendarDays, TrendingDown, TrendingUp, TriangleAlert } from "lucide-react";

interface CurrencyProps {
    label: string;
    value: string;
}

interface StatusStyleType {
    [key: string]: {
        color: string;
        label: string;
    };
}

export const currencyDatabase: CurrencyProps[] = [
    { label: "USD", value: "USD" },
    { label: "EUR", value: "EUR" },
    { label: "JPY", value: "JPY" },
    { label: "GBP", value: "GBP" },
];

export const StatusStyle: StatusStyleType = {
    SENT: { label: "SENT", color: "#1D4ED8" },
    PAID: { label: "PAID", color: "#15803D" },
    OVERDUE: { label: "OVERDUE", color: "#B91C1C" },
    DRAFT: { label: "DRAFT", color: "#52525B" },
};


export const cards = [
    { key: "overall", label: "Overall revenue", Icon: TrendingUp, color: "text-green-600" },
    { key: "outstanding", label: "Outstanding", Icon: TriangleAlert, color: "text-yellow-500" },
    { key: "overdue", label: "Overdue", Icon: TrendingDown, color: "text-red-600" },
    { key: "thisMonth", label: "This month revenue", Icon: CalendarDays, color: "text-blue-700" },
] as const;