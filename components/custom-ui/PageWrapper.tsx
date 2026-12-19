"use client";

import { ReactNode } from "react";
import Topbar from "./Topbar";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";

export default function PageWrapper({ children }: { children: ReactNode }) {
  const { data: session } = authClient.useSession();
  const isDemo = session?.user.isAnonymous === true;

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-3 rounded-lg bg-base overflow-hidden">
      {isDemo && (
        <div className="bg-primary p-2 rounded-md text-center">
          <p className="text-[14px] flex gap-1 justify-center items-center">
            <span>You are in demo mode, please</span>
            <Link
              href="/register?from=demo"
              className="text-secondary underline font-semibold text-[14px]"
            >
              Create account
            </Link>
            <span>to save your data</span>
          </p>
        </div>
      )}
      <Topbar />

      {children}
    </div>
  );
}
