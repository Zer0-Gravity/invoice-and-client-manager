import Image from "next/image";
import Link from "next/link";

export default function Header() {
  return (
      <header className="flex justify-between">
        <Image src="Logo_Light.svg" width="150" height="200" alt="logo-light" className="hidden dark:block"/>
        <Image src="Logo_Dark.svg" width="150" height="200" alt="logo-light" className="block dark:hidden"/>
        <div className="flex gap-2 items-center">
          <Link href={"/login"} className="text-primary font-semibold hover:underline transition-all">Login</Link>
          <Link href={"/register"} className="text-foreground font-semibold hover:underline transition-all">Register</Link>
        </div>
      </header>
  );
}
