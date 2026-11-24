"use client";

import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import {
    Table,
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
    TableCell,
} from "../ui/table";
import { Plus, Trash } from "lucide-react";
import { formattedNumber } from "@/utils/helpers";
import { useCalculateInvoice } from "@/utils/invoice-hook-form";
import { invoiceInput } from "@/app/(dashboard)/invoices/_components/NewInvoice";

export default function InvoiceItemsField() {
    const {
        register,
        control,
        formState: { errors },
    } = useFormContext<invoiceInput>();
    const { fields, append, remove } = useFieldArray({
        control,
        name: "items",
    });
    const [items, currency] = useWatch({
        control,
        name: ["items", "currency"],
    });
    const { finalTotal } = useCalculateInvoice();

    return (
        <div className="space-y-2">
            <div className="flex gap-2 items-center">
                <p className="font-semibold text-[14px]">Items Detail</p>
                {(errors.items?.length ?? 0) > 0 && (
                    <p className="text-red-500 text-[14px] animate-bounce">
                        Items form should not have an empty field
                    </p>
                )}
            </div>
            <Table className="bg-base rounded-xl border border-background-sidebar">
                <TableHeader>
                    <TableRow className="border-input-border">
                        <TableHead className="text-[14px] text-muted-foreground">
                            Item
                        </TableHead>
                        <TableHead className="w-16 text-[14px] text-muted-foreground">
                            QTY
                        </TableHead>
                        <TableHead className="w-32 text-[14px] text-muted-foreground">
                            Price
                        </TableHead>
                        <TableHead className="w-28 text-[14px] text-muted-foreground">
                            Total
                        </TableHead>
                        <TableHead className="w-10 text-[14px] text-muted-foreground">
                            <Trash color="red" size={14} />
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {fields.map((field, index) => {
                        const style =
                            "bg-input-background h-10 w-full rounded-md border border-input-border p-2 text-[12px]";
                        const item = items?.[index];
                        const total =
                            Number(item?.quantity || 0) *
                            Number(item?.price || 0);

                        return (
                            <TableRow
                                key={field.id}
                                className="border-none p-10"
                            >
                                <TableCell>
                                    <input
                                        type="text"
                                        {...register(`items.${index}.detail`)}
                                        className={style}
                                        placeholder="Item detail"
                                    />
                                </TableCell>
                                <TableCell>
                                    <input
                                        type="number"
                                        {...register(`items.${index}.quantity`)}
                                        className={style}
                                        placeholder="0"
                                    />
                                </TableCell>
                                <TableCell>
                                    <input
                                        type="number"
                                        {...register(`items.${index}.price`)}
                                        className={style}
                                        placeholder="0"
                                    />
                                </TableCell>
                                <TableCell>
                                    <input
                                        disabled
                                        value={total}
                                        className={style}
                                        readOnly
                                    />
                                </TableCell>
                                <TableCell>
                                    <button
                                        type="button"
                                        onClick={() => remove(index)}
                                        className="hover:scale-105 active:scale-98"
                                    >
                                        <Trash size={16} color="red" />
                                    </button>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
            <div className="flex justify-between items-center">
                <button
                    type="button"
                    onClick={() =>
                        append({
                            detail: "",
                            quantity: 1,
                            price: 0,
                        })
                    }
                    className="flex gap-2 items-center p-1.5 bg-primary text-foreground-primary rounded-md m-2 active:scale-98"
                >
                    <Plus size={16} />
                    <span className="text-[14px]">Add Item</span>
                </button>

                <h1 className="font-semibold m-4">
                    {`Total: ${formattedNumber(finalTotal, currency)}`}
                </h1>
            </div>
        </div>
    );
}
