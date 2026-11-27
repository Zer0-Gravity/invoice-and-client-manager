"use client";

import { Client } from "@/app/generated/prisma/client";
import { Switch } from "@/components/ui/switch";
import { FilePenLine, Send } from "lucide-react";
import { useState } from "react";
import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { sendInvoice } from "../actions";
import InvoiceItemsField from "@/components/custom-ui/InvoiceItemsField";
import InvoiceTaxDiscountNote from "@/components/custom-ui/InvoiceTaxDiscountNote";
import InvoiceDate from "@/components/custom-ui/InvoiceDate";
import InvoicePreview from "@/components/custom-ui/InvoicePreview";
import ClientSelector from "@/components/custom-ui/InvoiceClientSelector";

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

export type invoiceInput = z.input<typeof schemaInvoices>;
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

    const methods = useForm<invoiceInput, unknown, invoiceOutput>({
        resolver: zodResolver(schemaInvoices),
        defaultValues: {
            clientId: "",
            issueDate: new Date().toISOString().slice(0, 10),
            dueDate: "",
            currency: defCurrency || "USD",
            tax: 0,
            discount: 0,
            note: "",
            items: [{ detail: "", quantity: 1, price: 0 }],
        },
    });

    const handleSendInvoice = async (data: invoiceOutput) => {
        const promise = sendInvoice(data, "SENT").then((res) => {
            if (!res?.success)
                throw new Error(res?.error ?? "Failed to save into database");
            if (!res.emailSent)
                throw new Error(
                    res.error ?? "Invoice saved but email was not sent",
                );
            return res;
        });

        toast.promise(promise, {
            loading: "Sending invoice...",
            success: "Invoice sent",
            error: (err) =>
                err instanceof Error ? err.message : "Failed to send invoice",
        });

        try {
            await promise;
            methods.reset();
        } catch (error) {
            if (error instanceof Error) {
                console.log(error.message);
            }
        } finally {
            router.push("/invoices");
        }
    };

    const handleSaveDraft = async () => {
        const data = schemaInvoices.parse(methods.getValues());

        try {
            await toast.promise(sendInvoice(data, "DRAFT"), {
                success: "Invoice drafted",
                loading: "Saving into draft",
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
            methods.reset();
            router.push("/invoices");
        }
    };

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
                        onClick={methods.handleSubmit(handleSaveDraft)}
                        className="px-2.5 py-1.5 rounded-full text-[14px] bg-secondary text-foreground-secondary flex gap-2 items-center active:scale-98"
                    >
                        <FilePenLine
                            size={14}
                            className={`${methods.formState.isSubmitting && "animate-bounce"}`}
                        />
                        <span>Save to Draft</span>
                    </button>
                    <button
                        type="submit"
                        onClick={methods.handleSubmit(handleSendInvoice)}
                        className="px-2.5 py-1.5 rounded-full text-[14px] bg-primary text-foreground-primary flex gap-2 items-center active:scale-98"
                    >
                        <Send
                            size={14}
                            className={`${methods.formState.isSubmitting && "animate-bounce"}`}
                        />
                        <span>Send Invoice</span>
                    </button>
                </div>
            </header>

            <div className="flex-1 flex gap-5 overflow-y-auto h-full scroll-none">
                {/* Form Card */}
                <FormProvider {...methods}>
                    <form className="bg-card h-fit p-3 rounded-lg w-full space-y-3 ">
                        {/* Client Selector */}
                        <ClientSelector client={clientDB} />

                        {/* Invoice due, issue date and note */}
                        <InvoiceDate />

                        {/* Items List Sections */}
                        <InvoiceItemsField />

                        {/* Discount and Tax */}
                        <InvoiceTaxDiscountNote />
                    </form>

                    {/* Preview Card */}
                    {preview && <InvoicePreview client={clientDB} />}
                </FormProvider>
            </div>
        </div>
    );
}
