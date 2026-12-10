import { ChartNoAxesCombined, FileText, UsersRound } from "lucide-react";

export default function Features() {
  return (
    <section className="flex flex-col gap-10 my-30 items-center">
      <div className="flex flex-col items-center">
        <p className="text-primary text-[14px] font-semibold">Features</p>
        <h1 className="text-[40px] font-semibold">Control your business revenue</h1>
        <p className="text-[14px]">
          Here what you can do with our platform
        </p>
      </div>

      <div className="flex flex-wrap gap-10 justify-around">
        <div className="flex flex-col gap-2 items-center text-center max-w-[300px]">
          <div className="p-2 size-15 rounded-[10px] bg-primary/50 shadow-primary shadow-lg flex items-center justify-center"><FileText size={20} className="text-primary" /></div>
          <p className="font-bold">Download invoice as PDF</p>
          <p className="text-[14px] text-muted-foreground">
            Generate professional invoices and download them as PDF files
          </p>
        </div>
        <div className="flex flex-col gap-2 items-center text-center max-w-[300px]">
          <div className="p-2 size-15 rounded-[10px] bg-primary/50 shadow-primary shadow-lg flex items-center justify-center"><UsersRound size={20} className="text-primary" /></div>
          <p className="font-bold">Manage clients</p>
          <p className="text-[14px] text-muted-foreground">
            Keep all your client information organized in one place, making it easy to access and manage your business relationships
          </p>
        </div>
        <div className="flex flex-col gap-2 items-center text-center max-w-[300px]">
          <div className="p-2 size-15 rounded-[10px] bg-primary/50 shadow-primary shadow-lg flex items-center justify-center"><ChartNoAxesCombined size={20} className="text-primary" /></div>
          <p className="font-bold">Track your revenue</p>
          <p className="text-[14px] text-muted-foreground">
            Monitor your revenue and understand your how your business grows overtimes
          </p>
        </div>
      </div>
    </section>
  );
}
