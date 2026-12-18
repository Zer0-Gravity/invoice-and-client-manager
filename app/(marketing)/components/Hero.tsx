"use client";

import { authClient } from "@/lib/auth-client";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

export default function Hero() {
  const route = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleDemoClick = async () => {
    setIsLoading(true);
    try {
      const { error } = await authClient.signIn.anonymous();

      if (error) {
        toast.error("Failed to sign in anonymously. Please try again.");
        return;
      }

      route.push("/dashboard");
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`An error occurred: ${error.message}`);
      } else {
        console.log(String(error));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="flex flex-col gap-10 my-30">
      <div className="flex items-center justify-between gap-10">
        {/* Greeting */}
        <div className="w-1/2 space-y-5 py-5">
          <h1 className="text-[50px] font-bold leading-tight max-w-[420px]">
            <span className="text-primary">Manage clients.</span> Create
            invoices. Track every payment
          </h1>

          <p className="text-foreground text-[14px] max-w-[420px]">
            Everything you need to manage your freelance business finances, from
            client management to invoice tracking, all in one simple platform
          </p>

          <div className="flex items-center gap-4">
            <Link
              href={"/login"}
              className="w-[200px] h-[40px] rounded-full bg-primary font-semibold text-foreground-primary flex items-center justify-center active:scale-98 cursor-pointer text-[14px]"
            >
              Start Now
            </Link>
            <button
              className="w-[200px] h-[40px] rounded-full bg-secondary p-2 font-semibold text-foreground-secondary flex items-center justify-center active:scale-98 cursor-pointer text-[14px]"
              onClick={handleDemoClick}
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex gap-2 items-center">
                  <Loader2 size={20} className="animate-spin" />
                  <p className="select-none text-foreground-secondary font-semibold">Loading demo</p>
                </div>
              ) : (
                <p className="text-foreground-secondary font-semibold">Try Demo</p>
              )}
            </button>
          </div>
        </div>

        {/* Image */}
        <div className="relative w-full overflow-hidden">
          <Image
            src="/Dashboard.png"
            alt="Dashboard"
            width={1200}
            height={800}
            sizes="100vw"
            priority
            className="h-auto w-full max-w-[550px] ml-auto rounded-md
      [mask-image:linear-gradient(to_right,black_60%,transparent_100%)]
      [-webkit-mask-ima1ge:linear-gradient(to_right,black_60%,transparent_100%)]"
          />
        </div>
      </div>

      {/* Tagline */}
      <p className="text-center text-[12px] italic">
        &quot;Less paperwork. More control over your business.&quot;
      </p>
    </section>
  );
}
