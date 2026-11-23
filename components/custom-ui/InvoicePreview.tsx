"use client";

import { formatInvoice, formattedNumber } from "@/utils/helpers";
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../ui/table";
import { format } from "date-fns";
import { useFormContext, useWatch } from "react-hook-form";
import { invoiceInput } from "@/app/(dashboard)/invoices/_components/NewInvoice";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { authClient } from "@/lib/auth-client";
import { Client } from "@/app/generated/prisma/client";
import { useCalculateInvoice } from "@/utils/invoice-hook-form";

export default function InvoicePreview({
    client,
    number,
}: {
    client: Client[];
    number?: number;
}) {
    const { control } = useFormContext<invoiceInput>();

    //Subscribe the current user input from react hook form
    const [clientId, items, currency, dueDate, issueDate, note, discount, tax] =
        useWatch({
            control,
            name: [
                "clientId",
                "items",
                "currency",
                "dueDate",
                "issueDate",
                "note",
                "discount",
                "tax",
            ],
        });

    //Get the current logged in user data
    const { data: user } = authClient.useSession();

    const { subTotal, finalTotal, discountAmount, taxAmount } =
        useCalculateInvoice();

    if (!user) {
        return <div>Unauthorized</div>;
    }

    //Get the selected client
    const selectedClient = client.find(
        (client) => String(client.id) === clientId,
    );

    return (
        <section className="bg-card h-fit p-3 rounded-lg min-w-137.5 flex flex-col gap-5">
            <div className="flex justify-between">
                <div className="flex gap-2 items-center">
                    <Avatar className="size-10">
                        <AvatarImage src={user?.user.image ?? ""} />
                        <AvatarFallback>
                            {(user?.user.firstName?.charAt(0) ?? "") +
                                (user?.user.lastName?.charAt(0) ?? "")}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <h1 className="font-bold">Invoices number</h1>
                        <p className="text-muted-foreground text-[14px]">
                            {number ? formatInvoice(number) : "-"}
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
                        <h1 className="font-bold">{user?.user.businessName}</h1>
                    </div>
                </div>
            </div>
            <div className="flex justify-between gap-2">
                <p className="text-[14px] text-muted-foreground">
                    Due date:{" "}
                    <span className="font-semibold text-foreground">
                        {dueDate
                            ? format(dueDate as string | number | Date, "PPP")
                            : "-"}
                    </span>
                </p>
                <p className="text-[14px] text-muted-foreground">
                    Date issued:{" "}
                    <span className="font-semibold text-foreground">
                        {issueDate
                            ? format(issueDate as string | number | Date, "PPP")
                            : "-"}
                    </span>
                </p>
            </div>

            <Table className="bg-base rounded-lg border-input-border">
                <TableCaption>A list of your order detail</TableCaption>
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
                            <TableRow key={index} className="border-none">
                                <TableCell>{data.detail}</TableCell>
                                <TableCell>{Number(data.quantity)}</TableCell>
                                <TableCell>
                                    {formattedNumber(
                                        Number(data.price || 0),
                                        currency,
                                    )}
                                </TableCell>
                                <TableCell>
                                    {formattedNumber(total, currency)}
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
                        <span>{formattedNumber(subTotal, currency)}</span>
                    </p>
                    <p className="text-[14px] text-muted-foreground flex justify-between">
                        {`Discount (${discount}%)`}{" "}
                        <span>{formattedNumber(discountAmount, currency)}</span>
                    </p>
                    <p className="text-[14px] text-muted-foreground flex justify-between">
                        {`Tax (${tax}%)`}{" "}
                        <span>{formattedNumber(taxAmount, currency)}</span>
                    </p>
                    <p className="h-0.5 w-full bg-secondary" />
                    <p className="text-[14px] text-medium flex justify-between">
                        Total
                        <span>{formattedNumber(finalTotal, currency)}</span>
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
    );
}
