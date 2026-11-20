"use client";

import { Client } from "@/app/generated/prisma/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
import { currencyDatabase } from "@/utils/json";
import { FilePenLine, Percent, Plus, Send, Trash } from "lucide-react";
import { useState } from "react";
import z from "zod";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { sendInvoice } from "../actions";
import { formattedNumber } from "@/utils/helpers";

export interface ItemsRow {
    id: string;
    detail: string;
    quantity: string;
    price: string;
    total: number;
}

const schemaInvoices = z
    .object({
        clientId: z.string().min(1, "Please select a client"),
        issueDate: z.coerce.date(),
        dueDate: z.coerce.date({ message: "Due date is required" }),
        currency: z.string(),
        tax: z.coerce.number().min(0).max(100),
        discount: z.coerce.number().min(0).max(100),
        note: z.string().max(1000),
        items: z
            .array(
                z.object({
                    detail: z.string().min(1, "Item detail required"),
                    quantity: z.coerce.number().positive("Must be more than 0"),
                    price: z.coerce.number().min(0, "Invalid Price"),
                }),
            )
            .min(1, "Add at least one or more items"),
    })
    .refine((date) => date.dueDate >= date.issueDate, {
        message: "Due date must be after issued date",
        path: ["dueDate"],
    });

type invoiceInput = z.input<typeof schemaInvoices>;
export type invoiceOutput = z.output<typeof schemaInvoices>;

export default function NewInvoice({
    clientDB,
    defCurrency,
}: {
    clientDB: Client[];
    defCurrency: string | null | undefined;
}) {
    const [preview, setPreview] = useState<boolean>(true);
    const router = useRouter();

    const {
        register,
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<invoiceInput, unknown, invoiceOutput>({
        resolver: zodResolver(schemaInvoices),
        defaultValues: {
            clientId: "",
            issueDate: new Date().toISOString().slice(0, 10),
            dueDate: "",
            currency: "",
            tax: 0,
            discount: 0,
            note: "",
            items: [{ detail: "", quantity: 1, price: 0 }],
        },
    });

    //Use field array for items form
    const { fields, append, remove } = useFieldArray({
        control,
        name: "items",
    });

    //Use watch for subscribe the current user input into preview
    const [items, tax, discount, currency, clientId, note, issueDate, dueDate] =
        useWatch({
            control,
            name: [
                "items",
                "tax",
                "discount",
                "currency",
                "clientId",
                "note",
                "issueDate",
                "dueDate",
            ],
        });

    const { data: user, error } = authClient.useSession();

    if (error) {
        toast.error(error.message);
        return;
    }

    //Get the selected client
    const selectedClient = clientDB.find(
        (client) => String(client.id) === clientId,
    );

    //Calculate the total items
    const subTotal = items.reduce(
        (acc, i) => acc + Number(i.quantity || 0) * Number(i.price || 0),
        0,
    );

    // Count discount and tax
    const discountAmount = subTotal * (Number(discount) / 100);
    const discountedPrice = subTotal - discountAmount;
    const taxAmount = discountedPrice * (Number(tax) / 100);
    const finalTotal = taxAmount + discountedPrice;

    const onSubmit = async (data: invoiceOutput) => {
        try {
            await toast.promise(sendInvoice(data), {
                success: "Invoice sended",
                loading: "Sending an invoices",
                error: "An error occurred",
            });
        } catch (error) {
            if (error instanceof Error) {
                toast.error(error.message);
            } else {
                toast.error("Internal server error");
                console.log(String(error));
            }
        } finally {
            router.push("/invoices");
        }
    };

    const currentCurrency = currency || defCurrency || "USD";

    console.log("at 654:", { currency, defCurrency, currentCurrency });

    return (
        <div className="p-10 flex-1 overflow-hidden">
            <header className="flex justify-between gap-2 p-2">
                <div className="flex gap-2 items-center">
                    <Switch
                        checked={preview}
                        onCheckedChange={() => setPreview(!preview)}
                    />
                    <p className="text-[14px]">Preview</p>
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        className="px-2.5 py-1.5 rounded-full text-[14px] bg-secondary text-foreground-secondary flex gap-2 items-center active:scale-98"
                    >
                        <FilePenLine size={14} />
                        <span>Save to Draft</span>
                    </button>
                    <button
                        type="submit"
                        onClick={handleSubmit(onSubmit)}
                        className="px-2.5 py-1.5 rounded-full text-[14px] bg-primary text-foreground-primary flex gap-2 items-center active:scale-98"
                    >
                        <Send
                            size={14}
                            className={`${isSubmitting && "animate-bounce"}`}
                        />
                        <span>Send Invoice</span>
                    </button>
                </div>
            </header>

            <div className="flex-1 flex gap-5 overflow-y-auto h-full scroll-none">
                {/* Form Card */}
                <section className="bg-card h-fit p-3 rounded-lg w-full space-y-3 ">
                    {/* Client Selector */}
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
                                    onValueChange={(v) =>
                                        field.onChange(v ?? "")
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
                                                        {
                                                            selectedClient.businessName
                                                        }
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
                            )}
                        />
                    </div>

                    <div className="flex gap-3">
                        {/* Due Date */}
                        <div className="space-y-2 flex-1">
                            <div className="flex gap-2 items-center">
                                <p className="font-semibold text-[14px]">
                                    Due Date
                                </p>
                                <p className="text-red-500 text-[14px] animate-bounce">
                                    {errors.dueDate?.message}
                                </p>
                            </div>
                            <input
                                type="date"
                                {...register("dueDate")}
                                className="h-12 bg-input-background p-2 rounded-lg border border-input-border text-[14px] w-full"
                            />
                        </div>

                        {/* Date Issued */}
                        <div className="space-y-2 flex-1">
                            <p className="font-semibold text-[14px]">
                                Date Issued
                            </p>
                            <input
                                type="date"
                                {...register("issueDate")}
                                className="h-12 bg-input-background p-2 rounded-lg border border-input-border text-[14px] w-full"
                            />
                        </div>

                        {/* Currency Selector */}
                        <div className="space-y-2 flex-1">
                            <p className="font-semibold text-[14px]">
                                Currency
                            </p>
                            <Controller
                                name="currency"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={(v) =>
                                            field.onChange(v ?? "")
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
                                            {currencyDatabase.map((c, i) => (
                                                <SelectItem
                                                    key={i}
                                                    value={c.value}
                                                >
                                                    {c.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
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
                                {fields.map((field, index) => {
                                    const style =
                                        "bg-input-background h-10 w-full rounded-md border border-input-border p-2 text-[12px]";
                                    const item = items?.[index];
                                    const total =
                                        Number(item?.quantity || 0) *
                                        Number(item?.price || 9);

                                    return (
                                        <TableRow
                                            key={field.id}
                                            className="border-none p-10"
                                        >
                                            <TableCell>
                                                <input
                                                    type="text"
                                                    {...register(
                                                        `items.${index}.detail`,
                                                    )}
                                                    className={style}
                                                    placeholder="Item detail"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <input
                                                    type="number"
                                                    {...register(
                                                        `items.${index}.quantity`,
                                                    )}
                                                    className={style}
                                                    placeholder="0"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <input
                                                    type="number"
                                                    {...register(
                                                        `items.${index}.price`,
                                                    )}
                                                    className={style}
                                                    placeholder="0"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <input
                                                    disabled
                                                    value={total}
                                                    className={style}
                                                    readOnly
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        remove(index)
                                                    }
                                                    className="hover:scale-105 active:scale-98"
                                                >
                                                    <Trash
                                                        size={16}
                                                        color="red"
                                                    />
                                                </button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                        <div className="flex justify-between items-center">
                            <button
                                type="button"
                                onClick={() =>
                                    append({
                                        detail: "",
                                        quantity: 1,
                                        price: 0,
                                    })
                                }
                                className="flex gap-2 items-center p-1.5 bg-primary text-foreground-primary rounded-md m-2 active:scale-98"
                            >
                                <Plus size={16} />
                                <span className="text-[14px]">Add Item</span>
                            </button>

                            <h1 className="font-semibold m-4">
                                {`Total: ${formattedNumber(finalTotal, currentCurrency as string)}`}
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
                                    {...register("tax")}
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
                                    {...register("discount")}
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
                            {...register("note")}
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
                                        -
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <p className="text-[12px] font-light text-muted-foreground">
                                    Contact person
                                </p>
                                <div>
                                    <h1 className="font-bold">{`${user?.user.firstName} ${user?.user.lastName}`}</h1>
                                    <p className="text-muted-foreground text-[14px]">
                                        {user?.user.email}
                                    </p>
                                </div>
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
                                    {dueDate
                                        ? format(
                                              dueDate as string | number | Date,
                                              "PPP",
                                          )
                                        : "-"}
                                </span>
                            </p>
                            <p className="text-[14px] text-muted-foreground">
                                Date issued:{" "}
                                <span className="font-semibold text-foreground">
                                    {issueDate
                                        ? format(
                                              issueDate as
                                                  | string
                                                  | number
                                                  | Date,
                                              "PPP",
                                          )
                                        : "-"}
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
                                {items.map((data, index) => {
                                    const total =
                                        Number(data.quantity || 0) *
                                        Number(data.price || 0);

                                    return (
                                        <TableRow
                                            key={index}
                                            className="border-none"
                                        >
                                            <TableCell>{data.detail}</TableCell>
                                            <TableCell>
                                                {Number(data.quantity)}
                                            </TableCell>
                                            <TableCell>
                                                {formattedNumber(
                                                    Number(data.price || 0),
                                                    currentCurrency,
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {formattedNumber(
                                                    total,
                                                    currentCurrency,
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>

                        <div className="flex justify-end">
                            <div className="w-50 space-y-2">
                                <p className="text-[14px] text-muted-foreground flex justify-between">
                                    Sub Total
                                    <span>
                                        {formattedNumber(
                                            subTotal,
                                            currentCurrency,
                                        )}
                                    </span>
                                </p>
                                <p className="text-[14px] text-muted-foreground flex justify-between">
                                    {`Discount (${discount}%)`}{" "}
                                    <span>
                                        {formattedNumber(
                                            discountAmount,
                                            currentCurrency,
                                        )}
                                    </span>
                                </p>
                                <p className="text-[14px] text-muted-foreground flex justify-between">
                                    {`Tax (${tax}%)`}{" "}
                                    <span>
                                        {formattedNumber(
                                            taxAmount,
                                            currentCurrency,
                                        )}
                                    </span>
                                </p>
                                <p className="h-0.5 w-full bg-secondary" />
                                <p className="text-[14px] text-medium flex justify-between">
                                    Total
                                    <span>
                                        {formattedNumber(
                                            finalTotal,
                                            currentCurrency,
                                        )}
                                    </span>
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
