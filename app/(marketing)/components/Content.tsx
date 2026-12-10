import Image from "next/image";

export default function Content() {
  return (
    <section className="flex flex-col gap-10 my-20 items-center">
      <div className="flex flex-col items-center">
        <h1 className="text-[40px] font-semibold">
          All your business finances in one place
        </h1>
        <p className="text-muted-foreground text-[14px] max-w-[600px] my-5 text-center">
          Mercurio is an all-in-one financial management platform designed to
          simplify how you run your business. Manage clients, create invoices,
          monitor payments, and track your financial progress without switching
          between multiple tools.
        </p>
      </div>

      <div className="relative aspect-video overflow-hidden">
        <Image
          src="/DashboardBody.svg"
          alt="Description-image"
          width={1200}
          height={800}
          sizes="100vw"
          className="h-auto w-full ml-auto rounded-md"
        />
      </div>
    </section>
  );
}
