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
