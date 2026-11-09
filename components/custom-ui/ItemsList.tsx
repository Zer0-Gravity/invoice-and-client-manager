import { Plus, Trash } from "lucide-react";
import { useState } from "react";

interface ItemsRow {
    id: string;
    detail: string;
    quantity: string;
    price: string;
    total: string;
}

const createEmptyRow = (): ItemsRow => ({
    id: crypto.randomUUID(),
    detail: "",
    quantity: "",
    price: "",
    total: "",
});

export default function ItemsList() {
    const [rowList, setRowList] = useState<ItemsRow[]>([createEmptyRow()]);

    const addRow = () => {
        setRowList((prev) => [...prev, createEmptyRow()]);
    };

    //Update the input field on onChange command
    const updateField = (
        id: string,
        field: keyof Omit<ItemsRow, "id">, //Get the row id
        value: string,
    ) => {
        setRowList((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, [field]: value } : item,
            ),
        );
    };

    const removeRow = (rowId: string) => {
        setRowList((prev) => prev.filter((p) => p.id !== rowId));
    };

    return (
        <div className="space-y-2">
            <p className="font-semibold text-[14px]">Items Detail</p>
            <div className="bg-base rounded-2xl border border-background-sidebar">
                <div className="flex text-[13px] p-2 text-muted-foreground w-full justify-around">
                    <p className="w-40">Item</p>
                    <p className="w-13.75">QTY</p>
                    <p className="w-32.5">Price</p>
                    <p className="w-25">Total</p>
                </div>
                {rowList.map((row, index) => {
                    const total = Number(row.quantity) * Number(row.price) || 0;

                    return (
                        <div
                            key={index}
                            className="flex rounded-b-xl p-2 w-full justify-around"
                        >
                            <input
                                type="text"
                                className="bg-input-background h-10 w-40 rounded-md border border-input-border p-2 text-[12px]"
                                placeholder="Item detail"
                            />
                            <input
                                type="number"
                                value={row.quantity}
                                onChange={(e) =>
                                    updateField(
                                        row.id,
                                        "quantity",
                                        e.target.value,
                                    )
                                }
                                className="bg-input-background h-10 w-13.75 rounded-md border border-input-border p-2 text-[12px]"
                                placeholder="0"
                            />
                            <input
                                type="number"
                                value={row.price}
                                onChange={(e) =>
                                    updateField(row.id, "price", e.target.value)
                                }
                                className="bg-input-background h-10 w-32.5 rounded-md border border-input-border p-2 text-[12px]"
                                placeholder="0"
                            />
                            <input
                                type="number"
                                value={total}
                                className="bg-input-background h-10 w-25 rounded-md border border-input-border p-2 text-[12px]"
                                placeholder="0"
                                readOnly
                            />
                            <button onClick={() => removeRow(row.id)}>
                                <Trash size={16} color="red" />
                            </button>
                        </div>
                    );
                })}
                <button
                    onClick={addRow}
                    className="flex gap-2 items-center p-1.5 bg-primary text-foreground-primary rounded-md m-2 active:scale-98"
                >
                    <Plus size={16} />
                    <span className="text-[14px]">Add Item</span>
                </button>
            </div>
        </div>
    );
}
