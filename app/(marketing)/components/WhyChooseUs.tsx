import { ArrowRight, EyeIcon, FolderBookmark, Wand2 } from "lucide-react";

export default function WhyChooseUs() {
  return (
    <section className="flex flex-col gap-10 my-30 items-center">
      <div className="flex flex-col gap-2 items-center">
        <h1 className="text-[40px] font-semibold">Why Choose Us?</h1>
        <p className="text-muted-foreground text-[14px]">
          Spend less time managing your finances and more time growing your
          business with our all-in-one platform
        </p>
      </div>
      <div className="flex gap-2">
        {/* 1 */}
        <div className="space-y-3 max-w-[450px]">
          <div className="flex gap-2 items-center">
            <FolderBookmark size={20} className="text-primary" />
            <h2 className="font-medium text-primary">Everything organized</h2>
          </div>
          <div className="h-0.5 w-full bg-primary rounded-full" />
          <p className="text-muted-foreground text-[14px]">
            Keep all your client and invoice information in one place, making it
            easy to find what you need when you need it.
          </p>
        </div>

        {/* 2 */}
        <div className="space-y-3 max-w-[450px]">
          <div className="flex gap-2 items-center">
            <EyeIcon size={20} className="text-primary" />
            <h2 className="font-medium text-primary">Better visibility</h2>
          </div>
          <div className="h-0.5 w-full bg-primary rounded-full" />
          <p className="text-muted-foreground text-[14px]">
            Get a clear overview of your finances, including outstanding
            invoices, payments received, and revenue growth over time.
          </p>
        </div>

        {/* 3 */}
        <div className="space-y-3 max-w-[450px]">
          <div className="flex gap-2 items-center">
            <Wand2 size={20} className="text-primary" />
            <h2 className="font-medium text-primary">Less manual work</h2>
          </div>
          <div className="h-0.5 w-full bg-primary rounded-full" />
          <p className="text-muted-foreground text-[14px]">
            Simplyfy your everyday financial management task with our platform.
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 my-30">
        <h1 className="text-[40px] font-semibold">
          Ready to take control of your finances?
        </h1>
        <p>
          Start managing your client, invoice, and payment with Mercurio today!
        </p>
        <button className="flex gap-2 items-center  justify-center bg-secondary h-[50px] w-[200px] rounded-full">
          <p className="text-foreground-secondary font-semibold">
            Get started now!
          </p>
          <ArrowRight size={20} className="text-foreground-secondary" />
        </button>
      </div>
    </section>
  );
}
