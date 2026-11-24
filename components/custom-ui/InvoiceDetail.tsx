import { Download, ExternalLink, FileText, Loader2, Pen } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "../ui/sheet";
import { useState } from "react";
import { Invoice, Item } from "@/app/generated/prisma/client";
import toast from "react-hot-toast";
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
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { authClient } from "@/lib/auth-client";
import { formatInvoice, formattedNumber } from "@/utils/helpers";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "../ui/dialog";
import { PDFDownloadLink, PDFViewer } from "@react-pdf/renderer";
import MyDocument from "./SaveToPDF";
import Link from "next/link";

export type InvoiceData = Invoice & { items: Item[] };

export default function InvoiceDetail({ id }: { id: string }) {
    const [open, setOpen] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [invoice, setInvoice] = useState<InvoiceData | null>(null);

    const getInvoice = async () => {
        setIsLoading(true);
        try {
            console.log(id);
            const res = await fetch(`/api/invoice/${id}`);
            if (!res.ok) throw new Error("Failed to fetch");

            //Set the data into local state
            setInvoice(await res.json());
        } catch (error) {
            if (error instanceof Error) {
                toast.error(error.message);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleOpenChange = (isOpen: boolean) => {
        setOpen(isOpen);

        if (isOpen) {
            getInvoice();
        } else {
            setInvoice(null); //reset data when the sheet closed
        }
    };

    const { data: user, error } = authClient.useSession();

    if (error) {
        toast.error("Unauthorized");
        return;
    }

    const discountAmount =
        Number(invoice?.subTotal) * (Number(invoice?.discount) / 100);
    const discountedPrice = Number(invoice?.subTotal) - discountAmount;
    const taxAmount = discountedPrice * (Number(invoice?.tax) / 100);
    const finalTotal = taxAmount + discountedPrice;

    return (
        <Sheet open={open} onOpenChange={handleOpenChange}>
            <SheetTrigger
                type="button"
                className="p-2 rounded-lg bg-primary active:scale-98"
            >
                <ExternalLink size={14} color="white" />
            </SheetTrigger>
            <SheetContent
                showCloseButton={false}
                className="w-[90%] sm:max-w-200 border-none "
            >
                {isLoading && (
                    <div className="h-full w-full gap-3 flex items-center justify-center">
                        <Loader2 className="animate-spin" />
                        <h1>Loading data in progress</h1>
                    </div>
                )}

                {invoice && (
                    <>
                        <section className="bg-card h-full p-3 w-138 flex flex-col gap-5 rounded-lg border border-input-border mx-auto overflow-y-auto">
                            <div className="flex justify-between">
                                <div className="flex gap-2 items-center">
                                    <Avatar className="size-10">
                                        <AvatarImage
                                            src={user?.user.image ?? ""}
                                        />
                                        <AvatarFallback>
                                            {(user?.user.firstName?.charAt(0) ??
                                                "") +
                                                (user?.user.lastName?.charAt(
                                                    0,
                                                ) ?? "")}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h1 className="font-bold">
                                            Invoices number
                                        </h1>
                                        <p className="text-muted-foreground text-[14px]">
                                            {formatInvoice(invoice.number)}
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
                                            {invoice.clientName}
                                        </h1>
                                        <p className="text-[14px] text-muted-foreground">
                                            {invoice.clientEmail}
                                        </p>
                                        <p className="text-[14px] text-muted-foreground">
                                            {invoice.clientAddress}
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
                                        {format(invoice.dueDate, "PPP")}
                                    </span>
                                </p>
                                <p className="text-[14px] text-muted-foreground">
                                    Date issued:{" "}
                                    <span className="font-semibold text-foreground">
                                        {format(invoice.issueDate, "PPP")}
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
                                    {invoice.items.map((data, index) => {
                                        const total =
                                            Number(data.quantity || 0) *
                                            Number(data.price || 0);

                                        return (
                                            <TableRow
                                                key={index}
                                                className="border-none"
                                            >
                                                <TableCell>
                                                    {data.detail}
                                                </TableCell>
                                                <TableCell>
                                                    {Number(data.quantity)}
                                                </TableCell>
                                                <TableCell>
                                                    {formattedNumber(
                                                        Number(data.price),
                                                        invoice.currency,
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {formattedNumber(
                                                        total,
                                                        invoice.currency,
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
                                                invoice.subTotal,
                                                invoice.currency,
                                            )}
                                        </span>
                                    </p>
                                    <p className="text-[14px] text-muted-foreground flex justify-between">
                                        {`Discount (${(invoice.discount, invoice.currency)}%)`}{" "}
                                        <span>
                                            {formattedNumber(
                                                discountAmount,
                                                invoice.currency,
                                            )}
                                        </span>
                                    </p>
                                    <p className="text-[14px] text-muted-foreground flex justify-between">
                                        {`Tax (${invoice.tax}%)`}{" "}
                                        <span>
                                            {formattedNumber(
                                                taxAmount,
                                                invoice.currency,
                                            )}
                                        </span>
                                    </p>
                                    <p className="h-0.5 w-full bg-secondary" />
                                    <p className="text-[14px] text-medium flex justify-between">
                                        Total
                                        <span>
                                            {formattedNumber(
                                                finalTotal,
                                                invoice.currency,
                                            )}
                                        </span>
                                    </p>
                                </div>
                            </div>

                            <div className="h-0.5 bg-primary" />
                            <div className="space-y-3">
                                <h1 className="text-[14px]">
                                    Additional Note :{" "}
                                </h1>
                                <pre className="w-full h-auto min-h-15 bg-base resize-none rounded-lg pointer-events-none p-2 text-[14px]">
                                    {invoice.notes}
                                </pre>
                            </div>
                        </section>

                        <div className="flex justify-between items-center p-3">
                            <div className="flex gap-3 items-center">
                                <Dialog>
                                    <DialogTrigger className="flex gap-2 items-center px-3 py-1 bg-primary rounded-full active:scale-98">
                                        <FileText size={16} />
                                        <span>Save to PDF</span>
                                    </DialogTrigger>
                                    <DialogContent className="backdrop-blur-2xl w-[90vw] max-w-5xl sm:max-w-5xl">
                                        <DialogHeader>
                                            <DialogTitle>
                                                Save to PDF
                                            </DialogTitle>
                                            <DialogDescription>
                                                Save your invoce to PDF
                                            </DialogDescription>
                                        </DialogHeader>
                                        <PDFViewer
                                            className="w-full h-[70vh]"
                                            showToolbar={false}
                                        >
                                            <MyDocument invoiceDb={invoice} />
                                        </PDFViewer>
                                        <DialogFooter>
                                            <PDFDownloadLink
                                                document={
                                                    <MyDocument
                                                        invoiceDb={invoice}
                                                    />
                                                }
                                                fileName={`${formatInvoice(invoice.number)}.pdf`}
                                                className="bg-primary px-2 py-1 rounded-full active:scale-98"
                                            >
                                                {({ loading }) =>
                                                    loading ? (
                                                        <div className="flex gap-2 items-center text-foreground-primary">
                                                            <Loader2
                                                                size={14}
                                                                className="animate-spin"
                                                            />
                                                            <p className="animate-bounce">
                                                                Downloading...
                                                            </p>
                                                        </div>
                                                    ) : (
                                                        <div className="flex gap-2 items-center text-foreground-primary">
                                                            <Download
                                                                size={14}
                                                            />
                                                            <p className="text-[14px]">
                                                                Download PDF
                                                            </p>
                                                        </div>
                                                    )
                                                }
                                            </PDFDownloadLink>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                                {invoice.status === "DRAFT" && (
                                    <Link
                                        href={`/invoices/edit/${id}`}
                                        className="flex gap-2 items-center px-3 py-1 bg-secondary rounded-full disabled:opacity-40 active:scale-98"
                                    >
                                        <Pen size={16} />
                                        <span>Edit</span>
                                    </Link>
                                )}
                            </div>
                            <div className="flex gap-2 items-center">
                                <p className="text-muted-foreground">
                                    Current status:{" "}
                                </p>
                                <p>{invoice.status}</p>
                            </div>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
