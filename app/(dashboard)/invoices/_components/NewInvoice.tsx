"use client";

import { Client } from "@/app/generated/prisma/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { authClient } from "@/lib/auth-client";
import { currency } from "@/utils/json";
import { format } from "date-fns";
import { FilePenLine, Loader2, Percent, Plus, Send, Trash } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { sendInvoice } from "../actions";
import { useRouter } from "next/navigation";

export interface ItemsRow {
    id: string;
    detail: string;
    quantity: string;
    price: string;
    total: number;
}

const createEmptyRow = (): ItemsRow => ({
    id: crypto.randomUUID(),
    detail: "",
    quantity: "",
    price: "",
    total: 0,
});

export default function NewInvoice({
    clientDB,
    defCurrency,
}: {
    clientDB: Client[];
    defCurrency: string | null | undefined;
}) {
    const [selectedClientId, setSelectedCLientId] = useState<string>("");
    const [rowList, setRowList] = useState<ItemsRow[]>([createEmptyRow()]);
    const [currencySelector, setCurrencySelector] = useState<string>("");
    const [dueDate, setDueDate] = useState<string>("");
    const [dateIssued, setDateIssued] = useState<string>("");
    const [tax, setTax] = useState<number>(0);
    const [discount, setDiscount] = useState<number>(0);
    const [note, setNote] = useState<string>("");
    const [preview, setPreview] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const router = useRouter();

    const { data: user, error } = authClient.useSession();

    if (error) {
        toast.error(error.message);
        return;
    }

    const addRow = () => {
        setRowList((prev) => [...prev, createEmptyRow()]);
    };

    //Update the input field on onChange command
    const updateField = (
        id: string,
        field: keyof Omit<ItemsRow, "id">, //Get the row id
        value: string,
    ) => {
        setRowList((prev) =>
            prev.map((item) => {
                if (item.id !== id) return item;

                const updated = { ...item, [field]: value };

                //Update the total
                updated.total =
                    (Number(updated.quantity) || 0) *
                    (Number(updated.price) || 0);

                return updated;
            }),
        );
    };

    //Delete items in the row list
    const removeRow = (rowId: string) => {
        setRowList((prev) => prev.filter((p) => p.id !== rowId));
    };

    //Get the selected client
    const selectedClient = clientDB.find(
        (client) => String(client.id) === selectedClientId,
    );

    //Calculate the total items
    const subTotal = rowList.reduce(
        (acc, { total = 0 }) => acc + Number(total),
        0,
    );

    // Count discount and tax
    const discountAmount = subTotal * (discount / 100);
    const discountedPrice = subTotal - discountAmount;
    const taxAmount = discountedPrice * (tax / 100);
    const finalTotal = taxAmount + discountedPrice;

    //Format the final total based on the user default currency or selector
    const formattedNumber = (value: number) => {
        const formatVal = new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: `${currencySelector ? currencySelector : defCurrency}`,
        }).format(value);

        return formatVal;
    };

    const handleSendInvoice = async () => {
        try {
            setIsLoading(true);

            if (!selectedClientId) {
                toast.error("Please select a client");
                return;
            }

            if (rowList.length < 2) {
                toast.error("Please at least add one item");
                return;
            }

            //Sent the all data into actions server
            await sendInvoice(
                selectedClientId,
                dueDate,
                dateIssued,
                tax,
                discount,
                currencySelector,
                rowList,
            );

            router.push("/invoices");
        } catch (error) {
            if (error instanceof Error) {
                toast.error(error.message);
            } else {
                toast.error("Internal server error");
                console.log(String(error));
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-10 flex-1 overflow-hidden">
            <Dialog
                open={isLoading}
                onOpenChange={setIsLoading}
                disablePointerDismissal
            >
                <DialogContent
                    showCloseButton={false}
                    className="flex gap-2 items-center justify-center w-fit"
                >
                    <Loader2 size={20} className="animate-spin" />
                    <h1 className="animate-pulse">Processing a request</h1>
                </DialogContent>
            </Dialog>

            <header className="flex justify-between gap-2 p-2">
                <div className="flex gap-2 items-center">
                    <Switch
                        checked={preview}
                        onCheckedChange={() => setPreview(!preview)}
                    />
                    <p className="text-[14px]">Preview</p>
                </div>
                <div className="flex gap-2">
                    <button className="px-2.5 py-1.5 rounded-full text-[14px] bg-secondary text-foreground-secondary flex gap-2 items-center active:scale-98">
                        <FilePenLine size={14} />
                        <span>Save to Draft</span>
                    </button>
                    <button
                        onClick={handleSendInvoice}
                        className="px-2.5 py-1.5 rounded-full text-[14px] bg-primary text-foreground-primary flex gap-2 items-center active:scale-98"
                    >
                        <Send size={14} />
                        <span>Send Invoice</span>
                    </button>
                </div>
            </header>

            <div className="flex-1 flex gap-5 overflow-y-auto h-full scroll-none">
                {/* Form Card */}
                <section className="bg-card h-fit p-3 rounded-lg w-full space-y-3 ">
                    <div className="space-y-2">
                        <p className="font-semibold">Billed To</p>
                        <Select
                            value={selectedClientId}
                            onValueChange={(val) =>
                                setSelectedCLientId(val ?? "")
                            }
                        >
                            <SelectTrigger className="w-full h-14! border-input-border bg-input-background">
                                {selectedClient ? (
                                    <div className="flex gap-2 items-center">
                                        <Avatar className="border-none! ring-0 bg-secondary text-foreground-secondary! font-semibold">
                                            <AvatarFallback>
                                                {selectedClient.businessName
                                                    .slice(0, 2)
                                                    .toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="text-left">
                                            <h1 className="font-bold">
                                                {selectedClient.businessName}
                                            </h1>
                                            <p className="text-[12px] text-muted-foreground">
                                                {selectedClient.email}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <p>Select Client</p>
                                )}
                            </SelectTrigger>
                            <SelectContent className="w-fit">
                                {clientDB.map((client) => (
                                    <SelectItem
                                        key={client.id}
                                        value={String(client.id)}
                                    >
                                        <Avatar className="border-none! ring-0 bg-secondary text-foreground-secondary! font-semibold">
                                            <AvatarFallback>
                                                {client.businessName
                                                    .slice(0, 2)
                                                    .toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h1 className="font-bold">
                                                {client.businessName}
                                            </h1>
                                            <p className="text-[12px] text-muted-foreground">
                                                {client.email}
                                            </p>
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex gap-3">
                        <div className="space-y-2 flex-1">
                            <p className="font-semibold text-[14px]">
                                Due Date
                            </p>
                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="h-12 bg-input-background p-2 rounded-lg border border-input-border text-[14px] w-full"
                            />
                        </div>

                        <div className="space-y-2 flex-1">
                            <p className="font-semibold text-[14px]">
                                Date Issued
                            </p>
                            <input
                                type="date"
                                value={dateIssued}
                                onChange={(e) => setDateIssued(e.target.value)}
                                className="h-12 bg-input-background p-2 rounded-lg border border-input-border text-[14px] w-full"
                            />
                        </div>

                        <div className="space-y-2 flex-1">
                            <p className="font-semibold text-[14px]">
                                Currency
                            </p>
                            <Select
                                value={currencySelector}
                                onValueChange={(val) =>
                                    setCurrencySelector(val ?? "")
                                }
                            >
                                <SelectTrigger className="h-12! min-w-50 bg-input-background border-input-border w-full">
                                    <SelectValue
                                        placeholder="Use default currency"
                                        className="text-foreground"
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="">
                                        Default Currency
                                    </SelectItem>
                                    {currency.map((c, i) => (
                                        <SelectItem key={i} value={c.value}>
                                            {c.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Items List Sections */}
                    <div className="space-y-2">
                        <p className="font-semibold text-[14px]">
                            Items Detail
                        </p>
                        <Table className="bg-base rounded-xl border border-background-sidebar">
                            <TableHeader>
                                <TableRow className="border-input-border">
                                    <TableHead className="text-[14px] text-muted-foreground">
                                        Item
                                    </TableHead>
                                    <TableHead className="w-16 text-[14px] text-muted-foreground">
                                        QTY
                                    </TableHead>
                                    <TableHead className="w-32 text-[14px] text-muted-foreground">
                                        Price
                                    </TableHead>
                                    <TableHead className="w-28 text-[14px] text-muted-foreground">
                                        Total
                                    </TableHead>
                                    <TableHead className="w-10 text-[14px] text-muted-foreground">
                                        <Trash color="red" size={14} />
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rowList.map((row, index) => (
                                    <TableRow
                                        key={index}
                                        className="border-none p-10"
                                    >
                                        <TableCell>
                                            <input
                                                type="text"
                                                value={row.detail}
                                                onChange={(e) =>
                                                    updateField(
                                                        row.id,
                                                        "detail",
                                                        e.target.value,
                                                    )
                                                }
                                                className="bg-input-background h-10 w-full rounded-md border border-input-border p-2 text-[12px]"
                                                placeholder="Item detail"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <input
                                                type="number"
                                                value={row.quantity}
                                                onChange={(e) =>
                                                    updateField(
                                                        row.id,
                                                        "quantity",
                                                        e.target.value,
                                                    )
                                                }
                                                className="bg-input-background h-10 w-full rounded-md border border-input-border p-2 text-[12px]"
                                                placeholder="0"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <input
                                                type="number"
                                                value={row.price}
                                                onChange={(e) =>
                                                    updateField(
                                                        row.id,
                                                        "price",
                                                        e.target.value,
                                                    )
                                                }
                                                className="bg-input-background h-10 w-full rounded-md border border-input-border p-2 text-[12px]"
                                                placeholder="0"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <input
                                                type="number"
                                                disabled
                                                value={row.total}
                                                className="bg-input-background h-10 w-full rounded-md border border-input-border p-2 text-[12px]"
                                                placeholder="0"
                                                readOnly
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <button
                                                onClick={() =>
                                                    removeRow(row.id)
                                                }
                                                className="hover:scale-105 active:scale-98"
                                            >
                                                <Trash size={16} color="red" />
                                            </button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div className="flex justify-between items-center">
                            <button
                                onClick={addRow}
                                className="flex gap-2 items-center p-1.5 bg-primary text-foreground-primary rounded-md m-2 active:scale-98"
                            >
                                <Plus size={16} />
                                <span className="text-[14px]">Add Item</span>
                            </button>

                            <h1 className="font-semibold m-4">
                                {`Total: ${formattedNumber(finalTotal)}`}
                            </h1>
                        </div>
                    </div>

                    {/* Discount and Tax */}
                    <div className="flex gap-3">
                        <div className="flex-1 space-y-2">
                            <p className="font-semibold text-[14px]">Tax</p>
                            <div className="relative">
                                <input
                                    type="number"
                                    value={tax === 0 ? "" : tax}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setTax(val === "" ? 0 : Number(val));
                                    }}
                                    placeholder="0"
                                    className="bg-input-background h-10 rounded-md border border-input-border p-2 text-[12px] w-full"
                                />
                                <Percent
                                    size={14}
                                    className="absolute right-4 top-1/2 -translate-y-1/2"
                                />
                            </div>
                        </div>
                        <div className="flex-1 space-y-2">
                            <p className="font-semibold text-[14px]">
                                Discount
                            </p>
                            <div className="relative">
                                <input
                                    type="number"
                                    value={discount === 0 ? "" : discount}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setDiscount(
                                            val === "" ? 0 : Number(val),
                                        );
                                    }}
                                    placeholder="0"
                                    className="bg-input-background h-10 rounded-md border border-input-border p-2 text-[12px] w-full"
                                />
                                <Percent
                                    size={14}
                                    className="absolute right-4 top-1/2 -translate-y-1/2"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Note Section */}
                    <div className="space-y-2">
                        <p className="font-semibold text-[14px]">Notes</p>
                        <textarea
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            className="bg-input-background p-2 w-full text-[14px] rounded-lg border-input-border"
                            placeholder="Notes"
                        />
                    </div>
                </section>

                {/* Preview Card */}
                {preview && (
                    <section className="bg-card h-fit p-3 rounded-lg min-w-137.5 flex flex-col gap-5">
                        <div className="flex justify-between">
                            <div className="flex gap-2 items-center">
                                <Avatar className="size-10">
                                    <AvatarImage src={user?.user.image ?? ""} />
                                    <AvatarFallback>
                                        {(user?.user.firstName?.charAt(0) ??
                                            "") +
                                            (user?.user.lastName?.charAt(0) ??
                                                "")}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <h1 className="font-bold">
                                        Invoices number
                                    </h1>
                                    <p className="text-muted-foreground text-[14px]">
                                        INV-001
                                    </p>
                                </div>
                            </div>
                            <div>
                                <h1 className="font-bold">{`${user?.user.firstName} ${user?.user.lastName}`}</h1>
                                <p className="text-muted-foreground text-[14px]">
                                    {user?.user.email}
                                </p>
                            </div>
                        </div>

                        <div className="bg-primary h-0.5 w-full" />

                        <div className="flex justify-between">
                            <div>
                                <p className="font-medium text-muted-foreground text-[14px]">
                                    Billed to
                                </p>
                                <div>
                                    <h1 className="font-bold">
                                        {selectedClient?.businessName}
                                    </h1>
                                    <p className="text-[14px] text-muted-foreground">
                                        {selectedClient?.email}
                                    </p>
                                    <p className="text-[14px] text-muted-foreground">
                                        {selectedClient?.address}
                                    </p>
                                </div>
                            </div>
                            <div>
                                <p className="font-medium text-muted-foreground text-[14px]">
                                    Bill from
                                </p>
                                <div>
                                    <h1 className="font-bold">
                                        {user?.user.businessName}
                                    </h1>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-between gap-2">
                            <p className="text-[14px] text-muted-foreground">
                                Due date:{" "}
                                <span className="font-semibold text-foreground">
                                    {dueDate && format(dueDate, "PPP")}
                                </span>
                            </p>
                            <p className="text-[14px] text-muted-foreground">
                                Date issued:{" "}
                                <span className="font-semibold text-foreground">
                                    {dateIssued
                                        ? format(dateIssued, "PPP")
                                        : format(new Date(), "PPP")}
                                </span>
                            </p>
                        </div>

                        <Table className="bg-base rounded-lg border-input-border">
                            <TableCaption>
                                A list of your order detail
                            </TableCaption>
                            <TableHeader>
                                <TableRow className="border-input-border">
                                    <TableHead className="text-muted-foreground">
                                        Item
                                    </TableHead>
                                    <TableHead className="text-muted-foreground">
                                        Qty
                                    </TableHead>
                                    <TableHead className="text-muted-foreground">
                                        Price
                                    </TableHead>
                                    <TableHead className="text-muted-foreground">
                                        Total
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rowList.map((data) => (
                                    <TableRow
                                        key={data.id}
                                        className="border-none"
                                    >
                                        <TableCell>{data.detail}</TableCell>
                                        <TableCell>{data.quantity}</TableCell>
                                        <TableCell>{data.price}</TableCell>
                                        <TableCell>{data.total}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        <div className="flex justify-end">
                            <div className="w-50 space-y-2">
                                <p className="text-[14px] text-muted-foreground flex justify-between">
                                    Sub Total
                                    <span>{formattedNumber(subTotal)}</span>
                                </p>
                                <p className="text-[14px] text-muted-foreground flex justify-between">
                                    {`Discount (${discount}%)`}{" "}
                                    <span>
                                        {formattedNumber(discountedPrice)}
                                    </span>
                                </p>
                                <p className="text-[14px] text-muted-foreground flex justify-between">
                                    {`Tax (${tax}%)`}{" "}
                                    <span>{formattedNumber(taxAmount)}</span>
                                </p>
                                <p className="h-0.5 w-full bg-secondary" />
                                <p className="text-[14px] text-medium flex justify-between">
                                    Total
                                    <span>{formattedNumber(finalTotal)}</span>
                                </p>
                            </div>
                        </div>

                        <div className="h-0.5 bg-primary" />
                        <div className="space-y-3">
                            <h1 className="text-[14px]">Additional Note : </h1>
                            <pre className="w-full h-auto min-h-15 bg-base resize-none rounded-lg pointer-events-none p-2 text-[14px]">
                                {note}
                            </pre>
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
