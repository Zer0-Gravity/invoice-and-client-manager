"use client";

import { invoiceInput } from "@/app/(dashboard)/invoices/_components/NewInvoice";
import { Percent } from "lucide-react";
import { useFormContext } from "react-hook-form";

export default function TaxDiscount() {
    const { register } = useFormContext<invoiceInput>();

    return (
        <>
            <div className="flex gap-3">
                <div className="flex-1 space-y-2">
                    <p className="font-semibold text-[14px]">Tax</p>
                    <div className="relative">
                        <input
                            type="number"
                            {...register("tax")}
                            placeholder="0"
                            className="bg-input-background h-10 rounded-md border border-input-border p-2 text-[12px] w-full"
                        />
                        <Percent
                            size={14}
                            className="absolute right-4 top-1/2 -translate-y-1/2"
                        />
                    </div>
                </div>
                <div className="flex-1 space-y-2">
                    <p className="font-semibold text-[14px]">Discount</p>
                    <div className="relative">
                        <input
                            type="number"
                            {...register("discount")}
                            placeholder="0"
                            className="bg-input-background h-10 rounded-md border border-input-border p-2 text-[12px] w-full"
                        />
                        <Percent
                            size={14}
                            className="absolute right-4 top-1/2 -translate-y-1/2"
                        />
                    </div>
                </div>
            </div>

            {/* Note Section */}
            <div className="space-y-2">
                <p className="font-semibold text-[14px]">Notes</p>
                <textarea
                    {...register("note")}
                    className="bg-input-background p-2 w-full text-[14px] rounded-lg border-input-border"
                    placeholder="Notes"
                />
            </div>
        </>
    );
}
