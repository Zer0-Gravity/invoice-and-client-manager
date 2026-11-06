"use client";

import { Plus, Save } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTrigger,
} from "../ui/dialog";
import InputField from "./InputField";
import { FormProvider, useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const validatorSchema = z.object({
    name: z.string({
        error: (issue) =>
            issue.input === undefined
                ? "Business name is required"
                : "Invalid input",
    }),
    contactPerson: z.string().optional(),
    email: z.email("Invalid email format").min(1, "E-mail is required"),
    address: z.string().optional(),
    phone: z.string().optional(),
});

type FormData = z.infer<typeof validatorSchema>;

export default function NewClient() {
    const methods = useForm<FormData>({
        resolver: zodResolver(validatorSchema),
    });

    const handleAddClient = async (data: FormData) => {
        console.log(data);
    };

    return (
        <Dialog>
            <DialogTrigger className="bg-primary p-2 rounded-lg flex items-center gap-2">
                <Plus size={14} className="text-foreground-primary" />
                <p className="text-[14px] text-foreground-primary">
                    New Client
                </p>
            </DialogTrigger>
            <DialogContent className="p-4">
                <DialogHeader className="text-[20px] font-bold">
                    New Client
                </DialogHeader>
                <DialogDescription>
                    Add new client to your client list
                </DialogDescription>
                <FormProvider {...methods}>
                    <form
                        onSubmit={methods.handleSubmit(handleAddClient)}
                        className="space-y-4"
                    >
                        <InputField
                            name="name"
                            placeholder="e.g Acme Corp / John Doe"
                            label="Business Name"
                        />
                        <InputField
                            name="email"
                            placeholder="e.g acmecorp@mail.com"
                            label="E-mail"
                        />
                        <InputField
                            name="contactPerson"
                            placeholder="e.g John Doe (Optional)"
                            label="Contact Person"
                        />
                        <InputField
                            name="address"
                            placeholder="e.g 123 Market, Acadia (Optional)"
                            label="Address"
                        />
                        <InputField
                            name="phone"
                            placeholder="e.g +1-234-345-432 (Optional)"
                            label="Phone"
                        />
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                className="p-2 rounded-lg flex items-center gap-2 bg-primary active:scale-98"
                            >
                                <Save
                                    size={14}
                                    className="text-foreground-primary"
                                />
                                <span className="text-[14px] text-foreground-primary">
                                    Save
                                </span>
                            </button>
                        </div>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
}
