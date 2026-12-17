"use client"

import { features } from "@/utils/data-features"
import { formattedNumber } from "@/utils/helpers"
import { createColumnHelper } from "@tanstack/react-table"

interface TopClient {
    clientName: string,
    clientEmail: string,
    invoiceTotal: number,
    total: number
    currency: string
}

const columnHelper = createColumnHelper<typeof features, TopClient>()

export const columnsTop = [
    columnHelper.accessor("clientName", {
        header: () => <p>Client</p>,
        cell: ({row}) => <div className="flex flex-col gap-1">
            <p className="font-medium text-[14px]">{row.original.clientName}</p>
            <p className="text-muted-foreground text-[12px] font-light">{row.original.clientEmail}</p>
        </div>
    }),
    columnHelper.accessor("invoiceTotal", {
        header: () => <p>Invoice</p>
    }),
    columnHelper.accessor("total", {
        header: () => <p>Total</p>,
        cell: ({row}) => formattedNumber(row.original.total, row.original.currency )
    })
]