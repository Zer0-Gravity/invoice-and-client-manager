import { Checkbox } from "@/components/ui/checkbox";
import { features } from "@/utils/data-features";
import { createColumnHelper } from "@tanstack/react-table";
import { format } from "date-fns";
import { updateStatus } from "../../invoices/actions";

interface ColumnDetail {
    id: string;
    invoiceId: number;
    note: string;
    dueDate: Date;
    issueDate: Date;
    discount: number;
    tax: number;
    status: string;
    total: number;
}

const columnHelper = createColumnHelper<typeof features, ColumnDetail>();

export const columns = [
    columnHelper.display({
        id: "check-action",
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
    columnHelper.accessor("invoiceId", { header: () => <p>Invoice Id</p> }),
    columnHelper.accessor("note", { header: () => <p>Notes</p> }),
    columnHelper.accessor("dueDate", {
        header: () => <p>Due Date</p>,
        cell: ({ row }) => format(row.original.dueDate, "PPP"),
    }),
    columnHelper.accessor("issueDate", {
        header: () => <p>Issued Date</p>,
        cell: ({ row }) => format(row.original.issueDate, "PPP"),
    }),
    columnHelper.accessor("discount", { header: () => <p>Discount</p> }),
    columnHelper.accessor("tax", { header: () => <p>Tax</p> }),
    columnHelper.accessor("status", { header: () => <p>Status</p> }),
    columnHelper.accessor("total", { header: () => <p>Total</p> }),
    columnHelper.display({
        id: "action-button",
        header: () => <p>Action</p>,
        cell: ({ row }) => (
            <button
                className="bg-secondary text-foreground-secondary p-2 rounded-lg text-[12px] cursor-pointer active:scale-98"
                onClick={() => updateStatus(row.original.id)}
            >
                Mark as Paid
            </button>
        ),
    }),
];
