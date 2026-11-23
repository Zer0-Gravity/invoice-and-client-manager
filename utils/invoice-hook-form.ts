import { invoiceInput } from "@/app/(dashboard)/invoices/_components/NewInvoice";
import { useFormContext, useWatch } from "react-hook-form";

export function useCalculateInvoice() {
    const { control } = useFormContext<invoiceInput>();
    const [items, tax, discount] = useWatch({
        control,
        name: ["items", "tax", "discount"],
    });

    // Calculate subtotal
    const subTotal = items.reduce(
        (acc, cur) => acc + Number(cur.quantity || 0) * Number(cur.price || 0),
        0,
    );

    // then calculate with tax and discount
    const discountAmount = subTotal * (Number(discount) / 100);
    const discountPrice = subTotal - discountAmount;
    const taxAmount = discountPrice * (Number(tax) / 100);

    return {
        subTotal,
        discountAmount,
        discountPrice,
        taxAmount,
        finalTotal: discountPrice + taxAmount,
    };
}
