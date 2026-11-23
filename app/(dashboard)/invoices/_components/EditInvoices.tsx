"use client";

import { Client, Invoice, Item } from "@/app/generated/prisma/client";
import ClientSelector from "@/components/custom-ui/InvoiceClientSelector";
import InvoiceDate from "@/components/custom-ui/InvoiceDate";
import InvoiceItemsField from "@/components/custom-ui/InvoiceItemsField";
import InvoicePreview from "@/components/custom-ui/InvoicePreview";
import InvoiceTaxDiscountNote from "@/components/custom-ui/InvoiceTaxDiscountNote";
import { Switch } from "@/components/ui/switch";
import { FilePenLine, Send } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { invoiceInput } from "./NewInvoice";

type InvoiceProps = Invoice & { items: Item[] };

interface EditProps {
    invoiceDb: InvoiceProps;
    clientDb: Client[];
}

export default function EditInvoices({ invoiceDb, clientDb }: EditProps) {
    const [preview, setPreview] = useState<boolean>(false);

    const methods = useForm<invoiceInput>({
        defaultValues: {
            clientId: invoiceDb.clientId,
            dueDate: invoiceDb.dueDate.toISOString().slice(0, 10),
            issueDate: invoiceDb.issueDate.toISOString().slice(0, 10),
            currency: invoiceDb.currency,
            tax: invoiceDb.tax,
            discount: invoiceDb.discount,
            note: invoiceDb.notes ?? "",
            items:
                invoiceDb.items.map((item) => ({
                    detail: item.detail,
                    quantity: item.quantity,
                    price: item.price,
                })) ?? [],
        },
    });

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
                        <FilePenLine
                            size={14}
                            className={`${methods.formState.isSubmitting && "animate-bounce"}`}
                        />
                        <span>Update to Draft</span>
                    </button>
                    <button
                        type="submit"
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
                        <ClientSelector client={clientDb} />

                        {/* Invoice due, issue date and note */}
                        <InvoiceDate />

                        {/* Items List Sections */}
                        <InvoiceItemsField />

                        {/* Discount and Tax */}
                        <InvoiceTaxDiscountNote />
                    </form>

                    {/* Preview Card */}
                    {preview && (
                        <InvoicePreview
                            client={clientDb}
                            number={invoiceDb.number}
                        />
                    )}
                </FormProvider>
            </div>
        </div>
    );
}
