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

export default function NewClient() {
    const methods = useForm();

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
                    <form className="space-y-4">
                        <InputField
                            name="name"
                            placeholder="e.g Acme Corp / John Doe"
                            label="Business Name"
                        />
                        <InputField
                            name="contactPerson"
                            placeholder="e.g John Doe (Optional)"
                            label="Contact Person"
                        />
                        <InputField
                            name="email"
                            placeholder="e.g acmecorp@mail.com"
                            label="E-mail"
                        />
                        <InputField
                            name="address"
                            placeholder="e.g 123 Market, Acadia"
                            label="Address"
                        />
                        <InputField
                            name="phone"
                            placeholder="e.g +1-234-345-432"
                            label="Phone"
                        />
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                className="p-2 rounded-lg flex items-center gap-2 bg-primary"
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
