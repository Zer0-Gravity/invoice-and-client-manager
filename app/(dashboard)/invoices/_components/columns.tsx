"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { features } from "@/utils/data-features";
import {
    createColumnHelper,
    filterFn_equalsString,
} from "@tanstack/react-table";
import { format } from "date-fns";
import { updateStatus } from "../actions";
import { formatInvoice, formattedNumber } from "@/utils/helpers";
import { StatusStyle } from "@/utils/json";
import DeleteButton from "@/components/custom-ui/DeleteButtons";
import InvoiceDetail from "@/components/custom-ui/InvoiceDetail";
import Link from "next/link";
import { Pen } from "lucide-react";

export interface ClientColumnProps {
    id: string;
    invoiceId: number;
    name: string;
    dueDate: Date;
    dateIssued: Date;
    value: number;
    status: string;
    currency: string;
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
        cell: ({ row }) => formatInvoice(row.original.invoiceId),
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
        cell: ({ row }) =>
            formattedNumber(row.original.value, row.original.currency),
    }),
    columnHelper.accessor("status", {
        header: () => <p>Status</p>,
        cell: ({ row }) => {
            const status = StatusStyle[row.original.status];

            return (
                <div
                    style={{
                        backgroundColor: `${status.color}50`,
                        borderRadius: 100,
                        borderColor: `${status.color}`,
                    }}
                    className="w-fit px-3 py-1 border"
                >
                    <p
                        style={{ color: `${status.color}`, fontSize: 12 }}
                        className="font-bold"
                    >
                        {status.label}
                    </p>
                </div>
            );
        },
        filterFn: filterFn_equalsString,
    }),
    columnHelper.display({
        id: "actions-button",
        header: () => <p>Actions</p>,
        cell: ({ row }) => (
            <div className="flex gap-3 items-center">
                <button
                    disabled={
                        row.original.status === "PAID" ||
                        row.original.status === "DRAFT"
                    }
                    onClick={() => updateStatus(row.original.id)}
                    className="p-2 bg-secondary text-foreground-secondary rounded-lg text-[12px] active:scale-98 disabled:opacity-50"
                >
                    Mark as Paid
                </button>
                <DeleteButton id={row.original.id} />
                <InvoiceDetail id={row.original.id} />
                <button
                    disabled={row.original.status !== "DRAFT"}
                    className="p-2 rounded-lg bg-secondary active:scale-98 disabled:opacity-50"
                >
                    <Link href={`invoices/edit/${row.original.id}`}>
                        <Pen size={14} className="text-foreground-secondary" />
                    </Link>
                </button>
            </div>
        ),
    }),
]);
