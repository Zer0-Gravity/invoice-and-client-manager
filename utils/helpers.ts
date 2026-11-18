import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";

export const uploadAvatar = async (file: File): Promise<string> => {
    //Perform data fetching to the api router
    const avt = await fetch("/api/upload_image", { method: "POST" }).then(
        (avt) => avt.json(),
    );

    const { signature, apiKey, cloudName, ...signed } = avt;

    const form = new FormData();
    form.append("file", file);
    form.append("api_key", apiKey);
    form.append("signature", signature);
    Object.entries(signed).forEach(([c, v]) => form.append(c, String(v)));

    //Send the image data to Cloudinary
    const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
            method: "POST",
            body: form,
        },
    );

    //Get the respond from cloudinary
    const data = await res.json();
    if (!res.ok) return toast.error(data.error?.message ?? "Upload failed");

    return data.secure_url as string;
};

export const formattedNumber = (value: number) => {
    const { data: data, error } = authClient.useSession();

    if (error) return;

    const currency = data?.user.defaultCurrency;

    const formatVal = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: `${currency ? currency : "USD"}`,
    }).format(value);

    return formatVal;
};

export const formatInvoice = (n: number) => [
    `INV-${String(n).padStart(3, "0")}`,
];
