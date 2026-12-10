import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="space-y-10">
      <div className="flex justify-between w-full">
        <div className="space-y-3">
          <Image
            src="Logo_Light.svg"
            width="150"
            height="200"
            alt="logo-light"
            className="hidden dark:block"
          />
          <Image
            src="Logo_Dark.svg"
            width="150"
            height="200"
            alt="logo-light"
            className="block dark:hidden"
          />

          <p className="text-[14px] max-w-[450px]">
            Mercurio is a free financial management platform, built as a
            personal portofolio project.
          </p>
          <p className="text-[14px] max-w-[450px]">
            Manage your clients, create invoice, track payments, and stay in
            control of your business finance all in one place.
          </p>
        </div>

        <div>
            <h1 className="font-semibold text-[18px]">More about me</h1>
            <div className="flex gap-2 items-center">
              <p className="text-18 font-semibold">Email:</p>
              <a href="mailto:muslikhulimam878@gmail.com" className="text-blue-500 hover:underline">
                muslikhulimam878@gmail.com
              </a>
            </div>
            <div className="flex gap-2 items-center">
              <p className="text-18 font-semibold">Github:</p>
              <Link href={"https://github.com/Zer0-Gravity"} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                My github profile
              </Link>
            </div>
        </div>
      </div>

<div className="space-y-2">

      <div className="h-0.5 bg-primary rounded-full w-full"/>
      <div className="flex justify-between">
        <p className="text-[14px]">
          &copy; {new Date().getFullYear()} Mercurio App.
        </p>
        <p className="flex text-[14px] gap-2 items-center">
          Made with{" "}
          <span>
            <Heart size={16} className="fill-foreground text-foreground" />
          </span>{" "}
          by Ahmad Muslikhul Imam
        </p>
      </div>
</div>
    </footer>
  );
}
