import { Plus, Trash } from "lucide-react";
import { useState } from "react";

export default function ItemsList() {
    const [rowList, setRoeList] = useState([]);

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
                    return (
                        <div
                            key={index}
                            className="flex rounded-b-xl p-2 w-full justify-around"
                        >
                            <input
                                type="text"
                                className="bg-input-background h-10 w-40 rounded-md border border-input-border p-2 text-[12px]"
                            />
                            <input
                                type="number"
                                className="bg-input-background h-10 w-13.75 rounded-md border border-input-border p-2 text-[12px]"
                            />
                            <input
                                type="number"
                                className="bg-input-background h-10 w-32.5 rounded-md border border-input-border p-2 text-[12px]"
                            />
                            <input
                                type="number"
                                className="bg-input-background h-10 w-25 rounded-md border border-input-border p-2 text-[12px]"
                            />
                            <button>
                                <Trash size={16} color="red" />
                            </button>
                        </div>
                    );
                })}
                <button className="flex gap-2 items-center p-1.5 bg-primary text-foreground-primary rounded-md m-2">
                    <Plus size={16} />
                    <span className="text-[14px]">Add Item</span>
                </button>
            </div>
        </div>
    );
}
