"use client";

import {
    FlexRender,
    Table as ReactTableType,
    RowData,
} from "@tanstack/react-table";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../ui/table";
import { features } from "@/utils/data-features";
import { ChevronLeft, ChevronRight, Frown } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../ui/select";

interface TableProps<TData extends RowData> {
    tables: ReactTableType<typeof features, TData>;
}

export default function TableComp<TData extends RowData>({
    tables,
}: TableProps<TData>) {
    return (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden rounded-[15px]">
            <Table className="flex-1 min-h-0 overflow-auto scroll-style">
                <TableHeader className="sticky top-0 z-10 bg-card [&_tr]:border-muted-foreground/40">
                    {tables.getHeaderGroups().map((headerGroups) => (
                        <TableRow key={headerGroups.id}>
                            {headerGroups.headers.map((headers) => (
                                <TableHead key={headers.id} className="p-4">
                                    {headers.isPlaceholder ? null : (
                                        <FlexRender header={headers} />
                                    )}
                                </TableHead>
                            ))}
                        </TableRow>
                    ))}
                </TableHeader>

                <TableBody className="[&_tr]:border-muted-foreground/2 h-full">
                    {tables.getRowModel().rows.length !== 0 ? (
                        tables.getRowModel().rows.map((row) => (
                            <TableRow key={row.id} className="group">
                                {row.getAllCells().map((cell) => (
                                    <TableHead
                                        key={cell.id}
                                        className="p-4 cursor-pointer bg-card group-hover:text-foreground text-muted-foreground"
                                    >
                                        <FlexRender cell={cell} />
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell
                                colSpan={tables.getAllColumns().length}
                                className="bg-card"
                            >
                                <div className="flex gap-2 items-center justify-center p-2">
                                    <Frown size={16} />
                                    <p>No data available</p>
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>

            <div className="flex justify-between p-4 bg-card rounded-b-[15px] items-center">
                <p className="text-[12px] text-muted-foreground">{`Page ${tables.atoms.pagination.get().pageIndex + 1} out of ${tables.getPageCount()}`}</p>
                <div className="flex gap-2 items-center">
                    <div className="flex gap-2 items-center">
                        <p className="text-[12px] text-muted-foreground">
                            Page size
                        </p>
                        <Select
                            value={tables.atoms.pagination.get().pageSize}
                            onValueChange={(val) =>
                                tables.setPageSize(Number(val))
                            }
                        >
                            <SelectTrigger className="h-6.5!">
                                <SelectValue placeholder="0" />
                            </SelectTrigger>
                            <SelectContent>
                                {[5, 10, 15, 20].map((page, index) => (
                                    <SelectItem key={index} value={page}>
                                        {page}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <button
                        onClick={() => tables.previousPage()}
                        disabled={!tables.getCanPreviousPage()}
                        className="p-1 border border-muted-foreground rounded-md disabled:text-muted-foreground"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <button
                        onClick={() => tables.nextPage()}
                        disabled={!tables.getCanNextPage()}
                        className="p-1 border border-muted-foreground rounded-md disabled:text-muted-foreground"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}
