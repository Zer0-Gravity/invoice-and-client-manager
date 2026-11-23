"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Select, SelectContent, SelectItem, SelectTrigger } from "../ui/select";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { invoiceInput } from "@/app/(dashboard)/invoices/_components/NewInvoice";
import { Client } from "@/app/generated/prisma/client";

export default function ClientSelector({ client }: { client: Client[] }) {
    const {
        control,
        formState: { errors },
    } = useFormContext<invoiceInput>();

    const [clientId] = useWatch({ control, name: ["clientId"] });

    const selectedClient = client.find(
        (client) => String(client.id) === clientId,
    );

    return (
        <div className="space-y-2">
            <div className="flex items-center gap-2">
                <p className="font-semibold">Billed To</p>
                <p className="text-red-500 text-[14px] animate-bounce">
                    {errors.clientId?.message}
                </p>
            </div>
            <Controller
                name="clientId"
                control={control}
                render={({ field }) => (
                    <Select
                        value={field.value}
                        onValueChange={(v) => field.onChange(v ?? "")}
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
                            {client.map((client) => (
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
                )}
            />
        </div>
    );
}
