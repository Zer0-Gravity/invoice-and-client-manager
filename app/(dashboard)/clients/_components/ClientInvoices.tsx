import TableComp from "@/components/custom-ui/Table";
import { features } from "@/utils/data-features";
import { ColumnDef, RowData, useTable } from "@tanstack/react-table";

interface ClientInvoicesProps<TData extends RowData> {
    columns: ColumnDef<typeof features, TData, any>[];
    data: TData[];
}

export default function CLientInvoices<TData extends RowData>({
    data,
    columns,
}: ClientInvoicesProps<TData>) {
    const tables = useTable({
        data,
        columns,
        features,
    });

    return (
        <div>
            <TableComp tables={tables} />
        </div>
    );
}
