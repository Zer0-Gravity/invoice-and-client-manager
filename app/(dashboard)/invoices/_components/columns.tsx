"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { features } from "@/utils/data-features";
import {
    createColumnHelper,
    filterFn_equalsString,
} from "@tanstack/react-table";
import { format } from "date-fns";
import { updateStatus } from "../actions";

export interface ClientColumnProps {
    id: string;
    invoiceId: number;
    name: string;
    dueDate: Date;
    dateIssued: Date;
    value: number;
    status: string;
}

const columnHelper = createColumnHelper<typeof features, ClientColumnProps>();

export const columns = columnHelper.columns([
    columnHelper.display({
        id: "checkbox",
        header: ({ table }) => (
            <>
                <Checkbox
                    checked={table.getIsAllRowsSelected()}
                    onCheckedChange={(val) =>
                        table.toggleAllPageRowsSelected(!!val)
                    }
                />
            </>
        ),
        cell: ({ row }) => (
            <>
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(val) => row.toggleSelected(!!val)}
                />
            </>
        ),
    }),
    columnHelper.accessor("invoiceId", {
        header: () => <p>Invoice ID</p>,
    }),
    columnHelper.accessor("name", {
        header: () => <p>Name</p>,
    }),
    columnHelper.accessor("dueDate", {
        header: () => <p>Due Date</p>,
        cell: ({ row }) => format(row.original.dueDate, "PPP"),
    }),
    columnHelper.accessor("dateIssued", {
        header: () => <p>Date Issued</p>,
        cell: ({ row }) => format(row.original.dateIssued, "PPP"),
    }),
    columnHelper.accessor("value", {
        header: () => <p>Total</p>,
    }),
    columnHelper.accessor("status", {
        header: () => <p>Status</p>,
        filterFn: filterFn_equalsString,
    }),
    columnHelper.display({
        id: "actions-button",
        header: () => <p>Actions</p>,
        cell: ({ row }) => (
            <div className="flex gap-3 items-center">
                <button
                    onClick={() => updateStatus(row.original.id)}
                    className="p-2 bg-secondary text-foreground-secondary rounded-lg text-[12px] active:scale-98"
                >
                    Mark as Paid
                </button>
            </div>
        ),
    }),
]);
