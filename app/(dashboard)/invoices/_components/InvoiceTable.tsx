"use client";

import TableComp from "@/components/custom-ui/Table";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { features } from "@/utils/data-features";
import { ColumnDef, useTable } from "@tanstack/react-table";
import { Loader2, Plus, Search, Trash, X } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { deleteInvoice } from "../actions";
import toast from "react-hot-toast";

interface InvoiceTableProps<TData extends { id: string }> {
    columns: ColumnDef<typeof features, TData, any>[];
    data: TData[];
}

export default function InvoiceTable<TData extends { id: string }>({
    data,
    columns,
}: InvoiceTableProps<TData>) {
    const filter = ["All", "Paid", "Draft", "Sent", "Overdue"];

    const tables = useTable({
        data,
        columns,
        features,
        globalFilterFn: "equalsString",
        initialState: {
            pagination: {
                pageIndex: 0,
                pageSize: 5,
            },
        },
    });

    const [alertDeletion, setAlertDeletion] = useState<boolean>(false);

    const status =
        (tables.getColumn("status")?.getFilterValue() as string) || "All";

    // get the selected row ids
    const selectedRow = tables
        .getSelectedRowModel()
        .rows.map((item) => item.original.id);

    const handleDeleteInvoice = async () => {
        try {
            setAlertDeletion(true);
            await deleteInvoice(selectedRow);
            tables.resetRowSelection();
        } catch (error) {
            if (error instanceof Error) {
                toast.error(error.message);
            } else {
                toast.error("Internal server error");
                console.log(String(error));
            }
        } finally {
            setAlertDeletion(false);
        }
    };

    return (
        <section className="p-10 min-h-0 flex-1 flex flex-col gap-4">
            <div className="flex justify-between">
                <RadioGroup
                    value={status ?? ""}
                    onValueChange={(val) =>
                        tables
                            .getColumn("status")
                            ?.setFilterValue(val === "All" ? undefined : val)
                    }
                    className="flex gap-2 items-center"
                >
                    {filter.map((f, i) => (
                        <div key={i} className="relative z-10">
                            <RadioGroupItem
                                value={f}
                                id={f}
                                className="hidden"
                            />
                            <label
                                htmlFor={f}
                                className={`border px-4 py-0.5 rounded-full border-muted-background transition-all text-[14px] ${f === status ? "text-foreground-primary" : "text-muted-foreground"}`}
                            >
                                {f}
                            </label>
                            {f === status && (
                                <motion.div
                                    layoutId="filter-button"
                                    transition={{
                                        type: "spring",
                                        damping: 30,
                                        stiffness: 360,
                                    }}
                                    className="absolute inset-0 bg-primary rounded-full -z-1"
                                />
                            )}
                        </div>
                    ))}
                </RadioGroup>

                <div className="flex gap-3 items-center">
                    {selectedRow.length !== 0 && (
                        <div className="flex gap-5 items-center w-fit p-2 bg-primary/50 rounded-lg border border-primary">
                            <p className="text-nowrap text-[14px]">{`${selectedRow.length} Item is selected`}</p>
                            <div className="flex gap-2 items-center">
                                <Dialog disablePointerDismissal>
                                    <DialogTrigger className="p-1 hover:bg-red-500/30 rounded-md transition-all">
                                        <Trash
                                            size={16}
                                            className="text-red-500 stroke-3"
                                        />
                                    </DialogTrigger>
                                    <DialogContent
                                        showCloseButton={false}
                                        className="w-fit"
                                    >
                                        <DialogHeader>
                                            <DialogTitle>
                                                Delete Invoice
                                            </DialogTitle>
                                            <DialogDescription>
                                                {`Are you sure to delete ${selectedRow.length}
                                                invoice?, this change can't
                                                be undone`}
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter>
                                            <button
                                                onClick={handleDeleteInvoice}
                                                className="px-2 py-1 rounded-lg active:scale-96 bg-red-500/40 text-red-500"
                                            >
                                                Confirm
                                            </button>
                                            <DialogClose className="px-2 py-1 rounded-lg active:scale-96 bg-muted-background text-white">
                                                Cancel
                                            </DialogClose>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>

                                <Dialog
                                    open={alertDeletion}
                                    onOpenChange={setAlertDeletion}
                                    disablePointerDismissal
                                >
                                    <DialogContent
                                        showCloseButton={false}
                                        className="w-fit"
                                    >
                                        <div className="flex gap-2 items-center">
                                            <Loader2
                                                size={20}
                                                className="animate-spin"
                                            />
                                            <h1>{`Deleting ${selectedRow.length} invoices in progress`}</h1>
                                        </div>
                                    </DialogContent>
                                </Dialog>
                                <button
                                    onClick={() => tables.resetRowSelection()}
                                    className="p-1 hover:bg-primary rounded-md transition-all"
                                >
                                    <X size={16} className="stroke-3" />
                                </button>
                            </div>
                        </div>
                    )}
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
                    <Link
                        href={"/invoices/new"}
                        className="p-2 flex items-center justify-center bg-primary gap-3 rounded-lg active:scale-98 "
                    >
                        <Plus size={16} className="text-foreground-primary" />
                        <span className="text-[14px] text-foreground-primary whitespace-nowrap">
                            New Invoice
                        </span>
                    </Link>
                </div>
            </div>

            <TableComp tables={tables} />
        </section>
    );
}
