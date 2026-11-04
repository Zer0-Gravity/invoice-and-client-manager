"use client";

import TableComp from "@/components/custom-ui/Table";
import { features } from "@/utils/data-features";
import { ColumnDef, RowData, useTable } from "@tanstack/react-table";
import { Plus, Search } from "lucide-react";

interface ClientTableProps<TData extends RowData> {
    columns: ColumnDef<typeof features, TData, any>[];
    data: TData[];
}

export default function ClientTable<TData extends RowData>({
    columns,
    data,
}: ClientTableProps<TData>) {
    const tables = useTable({
        data,
        columns,
        features,
        globalFilterFn: "includeString",
    });

    return (
        <section className="px-10 py-2 space-y-4">
            <div className="flex justify-between">
                <div className="relative">
                    <input
                        type="text"
                        value={tables.state.globalFilter ?? ""}
                        onChange={(e) =>
                            tables.setGlobalFilter(String(e.target.value))
                        }
                        placeholder="Search..."
                        className="h-10 border border-input-border rounded-md pl-10 pr-5 bg-input-background outline-none text-[14px]"
                    />
                    <Search
                        size={16}
                        className="absolute top-1/2 -translate-y-1/2 left-4"
                    />
                </div>

                <div>
                    <button className="flex items-center gap-2 bg-primary p-2 rounded-lg active:scale-99">
                        <Plus size={16} />
                        <p className="text-[14px]">Add Client</p>
                    </button>
                </div>
            </div>
            <TableComp tables={tables} />
        </section>
    );
}
