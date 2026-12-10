import Image from "next/image";

export default function Hero() {
  return (
    <section className="flex flex-col gap-10 h-screen my-10">
      <div className="flex items-center justify-between gap-10">
        {/* Greeting */}
        <div className="w-1/2 space-y-5 py-5">
          <h1 className="text-[40px] font-semibold leading-tight max-w-[420px]">
            <span className="text-primary">Manage clients.</span> Create
            invoices. Track every payment
          </h1>

          <p className="text-foreground text-[14px] max-w-[420px]">
            Everything you need to manage your freelance business finances, from
            client management to invoice tracking, all in one simple platform
          </p>

          <div className="flex items-center gap-4">
            <button className="w-[160px] rounded-full bg-primary p-2 font-semibold text-nowrap text-foreground-primary">
              Start Now
            </button>
            <button className="w-[160px] rounded-full bg-secondary p-2 font-semibold text-nowrap text-foreground-secondary">
              Try Demo
            </button>
          </div>
        </div>

        {/* Image */}
        <div className="relative w-1/2 overflow-hidden">
          <Image
            src="/Dashboard.png"
            alt="Dashboard"
            width={1200}
            height={800}
            sizes="50vw"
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
