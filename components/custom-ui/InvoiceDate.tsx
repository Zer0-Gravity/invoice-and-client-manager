"use client";

import { Controller, useFormContext } from "react-hook-form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../ui/select";
import { currencyDatabase } from "@/utils/json";
import { invoiceInput } from "@/app/(dashboard)/invoices/_components/NewInvoice";

export default function InvoiceDate() {
    const {
        register,
        formState: { errors },
        control,
    } = useFormContext<invoiceInput>();

    return (
        <div className="flex gap-3">
            {/* Due Date */}
            <div className="space-y-2 flex-1">
                <div className="flex gap-2 items-center">
                    <p className="font-semibold text-[14px]">Due Date</p>
                    <p className="text-red-500 text-[14px] animate-bounce">
                        {errors.dueDate?.message}
                    </p>
                </div>
                <input
                    type="date"
                    {...register("dueDate")}
                    className="h-12 bg-input-background p-2 rounded-lg border border-input-border text-[14px] w-full"
                />
            </div>

            {/* Date Issued */}
            <div className="space-y-2 flex-1">
                <p className="font-semibold text-[14px]">Date Issued</p>
                <input
                    type="date"
                    {...register("issueDate")}
                    className="h-12 bg-input-background p-2 rounded-lg border border-input-border text-[14px] w-full"
                />
            </div>

            {/* Currency Selector */}
            <div className="space-y-2 flex-1">
                <p className="font-semibold text-[14px]">Currency</p>
                <Controller
                    name="currency"
                    control={control}
                    render={({ field }) => (
                        <Select
                            value={field.value}
                            onValueChange={(v) => field.onChange(v ?? "")}
                        >
                            <SelectTrigger className="h-12! min-w-50 bg-input-background border-input-border w-full">
                                <SelectValue
                                    placeholder="Use default currency"
                                    className="text-foreground"
                                />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">
                                    Default Currency
                                </SelectItem>
                                {currencyDatabase.map((c, i) => (
                                    <SelectItem key={i} value={c.value}>
                                        {c.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                />
            </div>
        </div>
    );
}
