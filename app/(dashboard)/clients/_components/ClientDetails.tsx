"use client";

import InputField from "@/components/custom-ui/InputField";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { motion } from "motion/react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import CLientInvoices from "./ClientInvoices";
import { Client, Invoice } from "@/app/generated/prisma/client";
import { columns } from "./columnDetail";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

type ClientDatabase = Client & { invoices: Invoice[] };

const schema = z.object({
    name: z.string(),
    email: z.string().email("Invalid email address"),
    contact: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
});

type Detail = z.infer<typeof schema>;

interface ClientProps {
    database: ClientDatabase;
}

export default function ClientDetails({ database }: ClientProps) {
    const [currentTab, setCurrentTab] = useState<string>("Client");
    const methods = useForm<Detail>({
        defaultValues: {
            name: database.businessName ?? "",
            email: database.email ?? "",
            contact: database.contactName ?? "",
            phone: database.phone ?? "",
            address: database.address ?? "",
        },
        resolver: zodResolver(schema),
    });

    const data = database.invoices.map((d) => ({
        id: d.id,
        invoiceId: d.number,
        note: d.notes ?? "",
        dueDate: d.dueDate,
        issueDate: d.issueDate,
        discount: d.discount,
        tax: d.tax,
        status: d.status,
        total: d.total,
    }));

    return (
        <div className="p-10">
            <section>
                <RadioGroup
                    value={currentTab}
                    onValueChange={(val) => setCurrentTab(val)}
                    className="flex gap-2"
                >
                    {["Client", "Invoices"].map((tab, i) => (
                        <div key={i} className="relative p-2">
                            <RadioGroupItem
                                value={tab}
                                id={tab}
                                className="hidden"
                            />
                            <label
                                htmlFor={tab}
                                className={`font-semibold ${tab === currentTab ? "text-foreground" : "text-muted-foreground"} transition-all`}
                            >
                                {tab}
                            </label>
                            {currentTab === tab && (
                                <motion.div
                                    layoutId="tab-action"
                                    transition={{
                                        type: "spring",
                                        damping: 30,
                                        stiffness: 360,
                                    }}
                                    className="absolute inset-0 border-b-2 border-input-border"
                                />
                            )}
                        </div>
                    ))}
                </RadioGroup>
            </section>

            <section className="py-4">
                {currentTab === "Client" && (
                    <FormProvider {...methods}>
                        <form className="space-y-3">
                            <div className="flex gap-3">
                                <div className="bg-card p-4 rounded-lg space-y-4 flex-1">
                                    <InputField
                                        name="name"
                                        placeholder="Client business name"
                                        label="Business Name"
                                    />
                                    <InputField
                                        name="email"
                                        placeholder="Client e-mail"
                                        label="E-mail"
                                    />
                                </div>
                                <div className="bg-card p-4 rounded-lg space-y-4 flex-1">
                                    <InputField
                                        name="contact"
                                        placeholder="Contact person"
                                        label="Contact Person"
                                    />
                                    <InputField
                                        name="phone"
                                        placeholder="Phone"
                                        label="Phone"
                                    />
                                </div>
                            </div>
                            <div className="bg-card p-4 rounded-lg space-y-4 flex-1">
                                <InputField
                                    name="address"
                                    placeholder="Address"
                                    label="Address"
                                />

                                <div className="flex justify-end">
                                    <button className="bg-primary p-2 rounded-md text-[14px]">
                                        Save Changes
                                    </button>
                                </div>
                            </div>
                        </form>
                    </FormProvider>
                )}

                {currentTab === "Invoices" && (
                    <CLientInvoices columns={columns} data={data} />
                )}
            </section>
        </div>
    );
}
