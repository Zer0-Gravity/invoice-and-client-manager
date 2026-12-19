"use client";

import { Loader2, Plus, Save, UserRound } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "../ui/dialog";
import InputField from "./InputField";
import { FormProvider, useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import toast from "react-hot-toast";
import { handleNewClient } from "@/app/(dashboard)/clients/actions";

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

export type FormData = z.infer<typeof validatorSchema>;

export default function NewClient() {
    const methods = useForm<FormData>({
        resolver: zodResolver(validatorSchema),
        defaultValues: {
            name: "",
            email: "",
            contactPerson: "",
            address: "",
            phone: "",
        },
    });
    const {
        reset,
        formState: { isDirty },
    } = methods;

    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [confirmation, setConfirmation] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    // Function to prevent dialog closing if there value inside form
    const handleInteract = (open: boolean) => {
        //If there any value show the alert dialog
        if (isDirty) {
            setConfirmation(true);
            return;
        }
        reset();
        setIsOpen(open);
    };

    const handleAddClient = async (data: FormData) => {
        try {
            setIsLoading(true);
            await handleNewClient(data);
        } catch (error) {
            if (error instanceof Error) {
                toast.error(error.message || "Internal server error");
            } else {
                toast.error(String(error));
            }
        } finally {
            setIsLoading(false);
            setIsOpen(false);
            reset();
        }
    };

    //Close and delete the form value upon execution
    const handleDestructive = () => {
        setConfirmation(false);
        setIsOpen(false);
        reset();
    };

    return (
        <>
            {/* Main Dialog */}
            <Dialog open={isOpen} onOpenChange={handleInteract}>
                <DialogTrigger className="bg-primary p-2 rounded-lg flex items-center gap-2 active:scale-98 cursor-pointer">
                    <UserRound size={14} className="text-foreground-primary" />
                    <p className="text-[14px] text-foreground-primary">
                        New Client
                    </p>
                </DialogTrigger>
                <DialogContent className="p-4">
                    <DialogHeader>
                        <DialogTitle className="text-[20px]">
                            {" "}
                            New Client
                        </DialogTitle>
                        <DialogDescription>
                            Add new client to your client list
                        </DialogDescription>
                    </DialogHeader>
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
                            <DialogFooter>
                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        className="p-2 rounded-lg flex items-center justify-center gap-2 bg-primary active:scale-98"
                                    >
                                        {isLoading ? (
                                            <>
                                                <Loader2
                                                    size={14}
                                                    className="text-foreground-primary animate-spin"
                                                />
                                                <span className="text-[14px] text-foreground-primary animate-pulse">
                                                    Saving
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <Save
                                                    size={14}
                                                    className="text-foreground-primary"
                                                />
                                                <span className="text-[14px] text-foreground-primary">
                                                    Save
                                                </span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </DialogFooter>
                        </form>
                    </FormProvider>
                </DialogContent>
            </Dialog>

            {/* Alert Dialog */}
            <Dialog open={confirmation} onOpenChange={setConfirmation}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Discard Changes?</DialogTitle>
                        <DialogDescription>
                            You have unsaved changes, are you sure to delete the
                            data?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <button
                            className="bg-green-500 p-2 rounded-lg text-white"
                            onClick={() => setConfirmation(false)}
                        >
                            Keep Editing
                        </button>
                        <button
                            className="bg-red-500 p-2 rounded-lg text-white"
                            onClick={handleDestructive}
                        >
                            Delete Values
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
