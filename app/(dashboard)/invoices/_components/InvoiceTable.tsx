"use client";

import TableComp from "@/components/custom-ui/Table";
import { features } from "@/utils/data-features";
import { ColumnDef, RowData, useTable } from "@tanstack/react-table";
import { Plus, Search } from "lucide-react";

interface InvoiceTableProps<TData extends RowData> {
    columns: ColumnDef<typeof features, TData, any>[];
    data: TData[];
}

export default function InvoiceTable<TData extends RowData>({
    data,
    columns,
}: InvoiceTableProps<TData>) {
    const filter = ["Paid", "Draft", "Sent", "Overdue"];
    const tables = useTable({
        data,
        columns,
        features,
    });

    return (
        <section className="p-10 space-y-4">
            <div className="flex justify-between">
                <div>
                    {filter.map((f, i) => (
                        <button
                            key={i}
                            className="border rounded-full px-4 py-0.5 border-muted-background text-muted-foreground text-[14px]"
                        >
                            {f}
                        </button>
                    ))}
                </div>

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
                    <button className="p-2 flex items-center gap-2 bg-primary rounded-lg">
                        <Plus size={16} />
                        <p className="text-[14px] text-foreground-primary">
                            New Invoice
                        </p>
                    </button>
                </div>
            </div>
            <TableComp tables={tables} />
        </section>
    );
}
