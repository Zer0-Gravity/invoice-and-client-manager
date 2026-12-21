"use client";

import { useSidebar } from "@/utils/store";
import { HandCoins, LayoutDashboard, UsersRound } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Sidebar() {
  const { isExpand } = useSidebar();
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState<boolean>(false);
  useEffect(() => setMounted(true), []);

  return (
    <AnimatePresence>
      {isExpand && (
        <motion.nav
          key="sidebar"
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 240, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="shrink-0 overflow-hidden"
        >
          <div className="w-60 p-4">
            <header className="p-2">
              <Image
                src={
                  mounted && resolvedTheme === "dark"
                    ? "/Logo_Light.svg"
                    : "/Logo_Dark.svg"
                }
                width={150}
                height={200}
                alt="logo"
              />
            </header>

            <section className="flex gap-1.5 flex-col mt-20">
              <Link
                href={"/dashboard"}
                className="flex gap-3 items-center hover:bg-accent hover:text-foreground-acc p-2 rounded-lg"
              >
                <LayoutDashboard size={18} />
                <p className="font-medium">Dashboard</p>
              </Link>
              <Link
                href={"/invoices"}
                className="flex gap-3 items-center hover:bg-accent hover:text-foreground-acc p-2 rounded-lg"
              >
                <HandCoins size={18} />
                <p className="font-medium">Invoices</p>
              </Link>
              <Link
                href={"/clients"}
                className="flex gap-3 items-center hover:bg-accent hover:text-foreground-acc p-2 rounded-lg"
              >
                <UsersRound size={18} />
                <p className="font-medium ">Clients</p>
              </Link>
            </section>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
