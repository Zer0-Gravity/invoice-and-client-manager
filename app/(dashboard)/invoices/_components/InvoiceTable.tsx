"use client";

import TableComp from "@/components/custom-ui/Table";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { features } from "@/utils/data-features";
import { ColumnDef, RowData, useTable } from "@tanstack/react-table";
import { Plus, Search } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

interface InvoiceTableProps<TData extends RowData> {
    columns: ColumnDef<typeof features, TData, any>[];
    data: TData[];
}

export default function InvoiceTable<TData extends RowData>({
    data,
    columns,
}: InvoiceTableProps<TData>) {
    const filter = ["All", "Paid", "Draft", "Sent", "Overdue"];
    const tables = useTable({
        data,
        columns,
        features,
        globalFilterFn: "equalsString",
    });

    const status =
        (tables.getColumn("status")?.getFilterValue() as string) || "All";

    return (
        <section className="p-10 space-y-4">
            <div className="flex justify-between">
                <RadioGroup
                    value={status ?? ""}
                    onValueChange={(val) =>
                        tables
                            .getColumn("status")
                            ?.setFilterValue(val === "All" ? undefined : val)
                    }
                    className="flex gap-2 items-center"
                >
                    {filter.map((f, i) => (
                        <div key={i} className="relative z-10">
                            <RadioGroupItem
                                value={f}
                                id={f}
                                className="hidden"
                            />
                            <label
                                htmlFor={f}
                                className={`border px-4 py-0.5 rounded-full border-muted-background transition-all text-[14px] ${f === status ? "text-foreground-primary" : "text-muted-foreground"}`}
                            >
                                {f}
                            </label>
                            {f === status && (
                                <motion.div
                                    layoutId="filter-button"
                                    transition={{
                                        type: "spring",
                                        damping: 30,
                                        stiffness: 360,
                                    }}
                                    className="absolute inset-0 bg-primary rounded-full -z-1"
                                />
                            )}
                        </div>
                    ))}
                </RadioGroup>

                <div className="flex gap-3 items-center">
                    <div className="relative">
                        <input
                            type="text"
                            className="outline-none h-10 bg-input-background rounded-md pl-10 pr-5 text-[14px] border border-input-border w-70"
                            placeholder="Search"
                            value={tables.state.globalFilter ?? ""}
                            onChange={(e) =>
                                tables.setGlobalFilter(String(e.target.value))
                            }
                        />
                        <Search
                            size={14}
                            className="absolute top-1/2 -translate-y-1/2 left-4 text-muted-foreground"
                        />
                    </div>
                    <Link
                        href={"/invoices/new"}
                        className="p-2 flex items-center justify-center bg-primary gap-3 rounded-lg active:scale-98 "
                    >
                        <Plus size={16} className="text-foreground-primary" />
                        <span className="text-[14px] text-foreground-primary whitespace-nowrap">
                            New Invoice
                        </span>
                    </Link>
                </div>
            </div>
            <TableComp tables={tables} />
        </section>
    );
}
