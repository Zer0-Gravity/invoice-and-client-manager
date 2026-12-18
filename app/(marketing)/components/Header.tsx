"use client"

import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Header() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <header className="flex justify-between">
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
      <div className="flex gap-2 items-center">
        <Link
          href={"/login"}
          className="text-primary font-semibold hover:underline transition-all"
        >
          Login
        </Link>
        <Link
          href={"/register"}
          className="text-foreground font-semibold hover:underline transition-all"
        >
          Register
        </Link>
      </div>
    </header>
  );
}
