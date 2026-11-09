"use client";

import { Client } from "@/app/generated/prisma/client";
import ItemsList from "@/components/custom-ui/ItemsList";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { currency } from "@/utils/json";
import { useState } from "react";

export default function NewInvoice({ clientDB }: { clientDB: Client[] }) {
    const [selectedClientId, setSelectedCLientId] = useState<string>("");

    const selectedClient = clientDB.find(
        (client) => String(client.id) === selectedClientId,
    );

    return (
        <div className="p-10 flex-1 border">
            <header className="flex justify-end gap-2">
                <button>Preview</button>
                <button>Send Invoice</button>
            </header>

            <div className="flex-1 min-h-0">
                <section className="bg-card h-full p-3 rounded-lg max-w-137.5 space-y-3 overflow-y-auto ">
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
                            <Select>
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
                    <ItemsList />

                    <div className="flex gap-3">
                        <div className="flex-1 space-y-2">
                            <p className="font-semibold text-[14px]">Tax</p>
                            <input
                                type="text"
                                className="bg-input-background h-10 rounded-md border border-input-border p-2 text-[12px] w-full"
                            />
                        </div>
                        <div className="flex-1 space-y-2">
                            <p className="font-semibold text-[14px]">
                                Discount
                            </p>
                            <input
                                type="text"
                                className="bg-input-background h-10 rounded-md border border-input-border p-2 text-[12px] w-full"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <p className="font-semibold text-[14px]">Notes</p>
                        <textarea
                            name=""
                            id=""
                            className="bg-input-background p-2 w-full rounded-lg border-input-border"
                        />
                    </div>
                </section>
            </div>
        </div>
    );
}
