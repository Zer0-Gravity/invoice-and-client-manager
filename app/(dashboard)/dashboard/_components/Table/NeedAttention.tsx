"use client"

import TableComp from "@/components/custom-ui/Table";
import { features } from "@/utils/data-features";
import { ColumnDef, RowData, useTable } from "@tanstack/react-table";

interface AttentionTableProps<TData extends RowData> {
  columns: ColumnDef<typeof features, TData, any>[];
  data: TData[];
}

export default function NeedAttention<TData extends RowData>({
  columns,
  data,
}: AttentionTableProps<TData>) {
  const tables = useTable({
    columns,
    data,
    features
  });

  return <TableComp tables={tables} />;
}
