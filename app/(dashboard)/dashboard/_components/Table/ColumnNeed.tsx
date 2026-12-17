"use client"

import { features } from "@/utils/data-features"
import { createColumnHelper } from "@tanstack/react-table"
import { format } from "date-fns"

interface ColumnNeed {
 clientName: string,
 dueDate: Date,
 overdueBy: number
 currency: string
 total: number
}

const columnHelper = createColumnHelper<typeof features, ColumnNeed>()

export const columns = [
    columnHelper.accessor("clientName", {
        header: () => <p>Client</p>
    }),
    columnHelper.accessor("dueDate", {
        header: () => <p>dueDates</p>,
        cell: ({row}) => <p>{format(row.original.dueDate, "d MMM yyyy")}</p>
    }),
    columnHelper.accessor("overdueBy", {
        header: () => <p>Overdue By</p>,
        cell: ({row}) => <p className="text-red-500">{`${row.original.overdueBy} ${row.original.overdueBy === 1 ? "Day" : "Days"}`}</p>
    }),
    columnHelper.accessor("currency", {
        header: () => <p>Currency</p>
    }),
    columnHelper.accessor("total", {
        header: () => <p>Amount</p>
    })
]