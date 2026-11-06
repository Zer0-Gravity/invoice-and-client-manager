/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { Sidebar } from "lucide-react";
import { usePathname } from "next/navigation";
import { Switch } from "../ui/switch";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useSidebar } from "@/utils/store";
import AccountProfile from "./AccountProfile";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "../ui/breadcrumb";
import Link from "next/link";

export default function Topbar() {
    const path = usePathname();
    const { setTheme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState<boolean>(false);
    const { setExpand } = useSidebar();

    //Prevent any hydration caused by next theme
    useEffect(() => setMounted(true), []);

    //Get the pathname, and split the "/", filter the empty space
    const pathSegments = path.split("/").filter((segment) => segment !== "");

    return (
        <section className="flex justify-between p-2">
            <div className="flex gap-2 items-center">
                <button
                    onClick={setExpand}
                    className="text-muted-foreground p-2 hover:bg-accent rounded-lg hover:text-foreground-acc"
                >
                    <Sidebar size={16} />
                </button>
                <div className="h-full w-1 rounded-full bg-muted-foreground" />
                <h1 className="font-semibold text-muted-foreground">
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbLink
                                    render={
                                        <Link href={"/dashboard"}>
                                            Dashboard
                                        </Link>
                                    }
                                />
                            </BreadcrumbItem>

                            {pathSegments.map((segment, index) => {
                                //Construct url for separately
                                const href = `/${pathSegments.slice(0, index + 1).join("?")}`;

                                //format the text from "my-page" to "My Page"
                                const label = segment
                                    .replace(/-/g, " ")
                                    .replace(/\b\w/g, (char) =>
                                        char.toUpperCase(),
                                    );

                                    
                                //get the last path
                                const isLast =
                                    index === pathSegments.length - 1;

                                return (
                                    <>
                                        <BreadcrumbSeparator />
                                        <BreadcrumbItem>
                                            {isLast ? (
                                                <BreadcrumbPage>
                                                    {label}
                                                </BreadcrumbPage>
                                            ) : (
                                                <BreadcrumbLink>
                                                    <Link href={href}>
                                                        {label}
                                                    </Link>
                                                </BreadcrumbLink>
                                            )}
                                        </BreadcrumbItem>
                                    </>
                                );
                            })}
                        </BreadcrumbList>
                    </Breadcrumb>
                </h1>
            </div>

            <div className="flex gap-2 items-center">
                <AccountProfile />
                <Switch
                    checked={mounted && resolvedTheme === "dark"}
                    onCheckedChange={() =>
                        setTheme(resolvedTheme === "dark" ? "light" : "dark")
                    }
                    disabled={!mounted}
                />
            </div>
        </section>
    );
}
