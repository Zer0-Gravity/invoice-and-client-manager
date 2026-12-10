import Image from "next/image";

export default function HowItWorks() {
  return (
    <section className="flex flex-col gap-10 my-30 items-center">
      <div className="flex flex-col items-center">
        <h1 className="text-[40px] font-semibold">How It Works?</h1>
        <p className="text-muted-foreground text-[14px]">
          Learn how our platform can help you manage your clients and invoices
        </p>
      </div>
      <div className="flex items-center gap-4">
        {/* Create client card */}
        <div className="h-[400px] w-[400px] rounded-[10px] bg-card p-3 flex flex-col gap-4">
          <Image
            src="/CClient.svg"
            alt="How It Works"
            width={200}
            height={200}
            className="w-full h-auto"
          />

          <div className="flex gap-3">
            <p className="size-7 border-3 border-primary rounded-full p-2 flex items-center justify-center font-bold text-primary">
              1
            </p>
            <div className="flex flex-col gap-2">
              <p className="text-primary font-semibold text-[18px]">
                Add your clients
              </p>
              <p className="text-muted-foreground text-[14px]">
                Easily manage and organize your client information
              </p>
            </div>
          </div>
        </div>

        {/* Monitor card */}
        <div className="h-[400px] w-[400px] rounded-[10px] bg-card p-3 flex flex-col gap-4">
          <Image
            src="/Track.svg"
            alt="How It Works"
            width={200}
            height={200}
            className="w-full h-auto"
          />

          <div className="flex gap-3">
            <p className="size-7 border-3 border-primary rounded-full p-2 flex items-center justify-center font-bold text-primary">
              2
            </p>
            <div className="flex flex-col gap-2">
              <p className="text-primary font-semibold text-[18px]">
                Monitor your invoices
              </p>
              <p className="text-muted-foreground text-[14px]">
                Monitor your invoices and payments, and track your revenue
                growth over time
              </p>
            </div>
          </div>
        </div>

        {/* Create invoice card */}
        <div className="h-[400px] w-[400px] rounded-[10px] bg-card p-3 flex flex-col gap-4">
          <Image
            src="/CInvoice.svg"
            alt="How It Works"
            width={200}
            height={200}
            className="w-full h-auto"
          />

          <div className="flex gap-3">
            <p className="size-7 border-3 border-primary rounded-full p-2 flex items-center justify-center font-bold text-primary">
              3
            </p>
            <div className="flex flex-col gap-2">
              <p className="text-primary font-semibold text-[18px]">
                Create invoices
              </p>
              <p className="text-muted-foreground text-[14px]">
                Easily create and send professional invoices to your clients
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
