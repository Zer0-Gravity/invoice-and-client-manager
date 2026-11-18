import { Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "../ui/dialog";
import toast from "react-hot-toast";
import { deleteInvoice } from "@/app/(dashboard)/invoices/actions";

export default function DeleteButton({ id }: { id: string }) {
    const [alert, setAlert] = useState<boolean>(false);
    const [alertDeletion, setAlertDeletion] = useState<boolean>(false);

    const handleDeleteIInvoice = async () => {
        try {
            setAlertDeletion(true);
            await deleteInvoice(id);
            setAlert(false);
        } catch (error) {
            if (error instanceof Error) {
                toast.error(error.message);
            } else {
                console.error(String(error));
            }
        } finally {
            setAlertDeletion(false);
        }
    };

    return (
        <>
            <Dialog
                open={alert}
                onOpenChange={setAlert}
                disablePointerDismissal
            >
                <DialogContent showCloseButton={false} className="w-fit">
                    <DialogHeader>
                        <DialogTitle>Delete Invoice</DialogTitle>
                        <DialogDescription>
                            Are you sure to delete this invoice?, this change
                            can&apos;t be undone
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <button
                            onClick={handleDeleteIInvoice}
                            className="px-2 py-1 rounded-lg active:scale-96 bg-red-500/40 text-red-500"
                        >
                            Confirm
                        </button>
                        <button
                            onClick={() => setAlert(false)}
                            className="px-2 py-1 rounded-lg active:scale-96 bg-muted-background text-white"
                        >
                            Cancel
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={alertDeletion}
                onOpenChange={setAlertDeletion}
                disablePointerDismissal
            >
                <DialogContent showCloseButton={false} className="w-fit">
                    <div className="flex gap-2 items-center">
                        <Loader2 size={20} className="animate-spin" />
                        <h1>Deleting in progress</h1>
                    </div>
                </DialogContent>
            </Dialog>
            <button
                onClick={() => setAlert(true)}
                className="bg-red-500 p-2 rounded-lg active:scale-95"
            >
                <Trash2 size={14} className="text-white" />
            </button>
        </>
    );
}
