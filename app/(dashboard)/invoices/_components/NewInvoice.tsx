"use client";

import { Client } from "@/app/generated/prisma/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { currency } from "@/utils/json";
import { Percent, Plus, Trash } from "lucide-react";
import { useState } from "react";

interface ItemsRow {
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
    const [tax, setTax] = useState<number>(0);
    const [discount, setDiscount] = useState<number>(0);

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
    const taxAmount = subTotal * (tax / 100);
    const finalTotal = taxAmount + discountedPrice;

    //Format the final total based on the user default currency or selector
    const formattedSubTotal = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: `${currencySelector ? currencySelector : defCurrency}`,
    }).format(finalTotal);

    return (
        <div className="p-10 flex-1 overflow-hidden">
            <header className="flex justify-end gap-2">
                <button>Preview</button>
                <button>Send Invoice</button>
            </header>

            <div className="flex-1 overflow-y-auto h-full scroll-none">
                <section className="bg-card h-fit p-3 rounded-lg max-w-137.5 space-y-3 ">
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
                        <div className="bg-base rounded-2xl border border-background-sidebar">
                            <div className="flex text-[13px] p-2 text-muted-foreground w-full justify-around">
                                <p className="w-40">Item</p>
                                <p className="w-13.75">QTY</p>
                                <p className="w-32.5">Price</p>
                                <p className="w-25">Total</p>
                            </div>
                            {rowList.map((row, index) => {
                                return (
                                    <div
                                        key={index}
                                        className="flex rounded-b-xl p-2 w-full justify-around"
                                    >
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
                                            className="bg-input-background h-10 w-40 rounded-md border border-input-border p-2 text-[12px]"
                                            placeholder="Item detail"
                                        />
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
                                            className="bg-input-background h-10 w-13.75 rounded-md border border-input-border p-2 text-[12px]"
                                            placeholder="0"
                                        />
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
                                            className="bg-input-background h-10 w-32.5 rounded-md border border-input-border p-2 text-[12px]"
                                            placeholder="0"
                                        />
                                        <input
                                            type="number"
                                            value={row.total}
                                            className="bg-input-background h-10 w-25 rounded-md border border-input-border p-2 text-[12px]"
                                            placeholder="0"
                                            readOnly
                                        />
                                        <button
                                            onClick={() => removeRow(row.id)}
                                        >
                                            <Trash size={16} color="red" />
                                        </button>
                                    </div>
                                );
                            })}
                            <div className="flex justify-between items-center">
                                <button
                                    onClick={addRow}
                                    className="flex gap-2 items-center p-1.5 bg-primary text-foreground-primary rounded-md m-2 active:scale-98"
                                >
                                    <Plus size={16} />
                                    <span className="text-[14px]">
                                        Add Item
                                    </span>
                                </button>

                                <h1 className="font-semibold m-4">
                                    {`Total: ${formattedSubTotal}`}
                                </h1>
                            </div>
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

                    <div className="space-y-2">
                        <p className="font-semibold text-[14px]">Notes</p>
                        <textarea
                            className="bg-input-background p-2 w-full text-[14px] rounded-lg border-input-border"
                            placeholder="Notes"
                        />
                    </div>
                </section>
            </div>
        </div>
    );
}
