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
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import toast from "react-hot-toast";
import { updateDraft } from "../actions";
import { useRouter } from "next/navigation";

type InvoiceProps = Invoice & { items: Item[] };

interface EditProps {
    invoiceDb: InvoiceProps;
    clientDb: Client[];
}

const schemaEdit = z
    .object({
        id: z.string(),
        clientId: z.string(),
        dueDate: z.coerce.date({ message: "Due date can't be empty" }),
        issueDate: z.coerce.date(),
        currency: z.string(),
        tax: z.coerce.number().min(0).max(100),
        discount: z.coerce.number().min(0).max(100),
        note: z.string(),
        items: z.array(
            z.object({
                detail: z.string().min(1, "Item detail required"),
                quantity: z.coerce.number().positive("Must be more than 0"),
                price: z.coerce
                    .number()
                    .min(0, "Invalid Price")
                    .min(1, "Add at least one items"),
            }),
        ),
    })
    .refine((date) => date.dueDate >= date.issueDate, {
        message: "Due date must be after issued date",
        path: ["dueDate"],
    });
type invoiceInputEdit = z.input<typeof schemaEdit>;
export type invoiceOutputEdit = z.output<typeof schemaEdit>;

export default function EditInvoices({ invoiceDb, clientDb }: EditProps) {
    const [preview, setPreview] = useState<boolean>(false);
    const router = useRouter();

    const methods = useForm<invoiceInputEdit, unknown, invoiceOutputEdit>({
        defaultValues: {
            id: invoiceDb.id,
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
        resolver: zodResolver(schemaEdit),
    });

    const handleUpdateDraft = async (data: invoiceOutputEdit) => {
        try {
            await toast.promise(updateDraft(data, "DRAFT"), {
                loading: "Saving update",
                success: "Draft updated!",
                error: "An error occurred when saving update",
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

    const handleSendInvoice = async (data: invoiceOutputEdit) => {
        try {
            await toast.promise(updateDraft(data, "SENT"), {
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
                        onClick={methods.handleSubmit(handleUpdateDraft)}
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
