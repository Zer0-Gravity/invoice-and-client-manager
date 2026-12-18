"use client";

import NewClient from "@/components/custom-ui/NewClient";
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
import { features } from "@/utils/data-features";
import { ColumnDef, useTable } from "@tanstack/react-table";
import { Loader2, Search, Trash, X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { deleteClient } from "../actions";
import { InvoiceColumnHelper } from "./columns";

interface ClientTableProps {
    columns: ColumnDef<typeof features, InvoiceColumnHelper, any>[];
    data: InvoiceColumnHelper[];
}

export default function ClientTable({
    columns,
    data,
}: ClientTableProps) {
    const tables = useTable({
        data,
        columns,
        features,
        globalFilterFn: "includeString",
        initialState: {
            pagination: {
                pageIndex: 0,
                pageSize: 5,
            },
        },
    });

    const [alertDeletion, setAlertDeletion] = useState<boolean>(false);

    const selectedRow = tables
        .getSelectedRowModel()
        .rows.map((item) => item.original.id);

    const handleDeleteClient = async () => {
        try {
            setAlertDeletion(true);
            await deleteClient(selectedRow);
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
        <section className="px-10 py-2 flex-1 flex flex-col gap-4">
            <div className="flex justify-between">
                <div className="flex gap-5 items-center">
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
                                                clients?, this change can't
                                                be undone`}
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter>
                                            <button
                                                onClick={handleDeleteClient}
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
                                            <h1>{`Deleting ${selectedRow.length} clients in progress`}</h1>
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
                </div>

                <div>
                    <NewClient />
                </div>
            </div>
            <TableComp tables={tables} />
        </section>
    );
}
