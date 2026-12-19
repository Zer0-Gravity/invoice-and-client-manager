import { ChevronDown, Loader2, LogOut, Settings } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import ButtonTheme from "./ButtonTheme";

export default function AccountProfile() {
  const { data: user, isPending, error } = authClient.useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const isDemo = user?.user.isAnonymous === true;

  if (isPending)
    return (
      <div className="flex justify-center items-center gap-2">
        <p className="animate-pulse text-[12px]">Loading</p>
        <Loader2 size={12} className="animate-spin" />
      </div>
    );
  if (error)
    return (
      <div>
        <p>No account found</p>
      </div>
    );

  const handleLogOut = () => {
    setIsLoading(true);
    try {
      authClient.signOut(
        { callbackURL: "/login" },
        { onSuccess: () => router.push("/login") },
      );
    } catch (error) {
      if (error instanceof Error) {
        console.log(error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="flex gap-2 items-center">
      <div className="flex gap-2 items-center">
        <h1 className="text-[14px]">{`${user?.user.firstName} ${user?.user.lastName}`}</h1>
        <Avatar className="bg-secondary size-6">
          <AvatarImage src={user?.user.image ?? ""} />
          <AvatarFallback className="text-foreground-secondary text-[10px] ring-0!">
            {user?.user.name.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      </div>

      {/* Garis raja ngawi */}
      <div className="w-0.5 rounded-full h-full bg-muted-foreground" />

      <Popover>
        <PopoverTrigger className="group flex gap-2 h-full items-center hover:bg-card rounded-[10px] transition-all p-2">
          <Settings size={20} className="text-muted-foreground" />
          <ChevronDown
            size={20}
            className="text-muted-foreground rotate-90 group-hover:rotate-0 transition-all"
          />
        </PopoverTrigger>
        <PopoverContent>
          <div className="space-y-3">
            <div className="flex gap-2 items-center">
              <Avatar className="bg-secondary size-10">
                <AvatarImage src={user?.user.image ?? ""} />
                <AvatarFallback className="text-foreground-secondary text-[10px] ring-0!">
                  {user?.user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="font-bold text-[18px]">
                  {`${user?.user.firstName} ${user?.user.lastName}`}
                </h1>
                <p className="text-muted-foreground text-[12px]">
                  {user?.user.email}
                </p>
              </div>
            </div>
            <div className="flex justify-between items-center p-2 rounded-md bg-muted-background">
              <h2 className="font-medium">Theme</h2>
              <ButtonTheme />
            </div>
            {!isDemo && (
              <Link
                href={"/account"}
                className="flex gap-2 items-center p-2 bg-muted-background rounded-md"
              >
                <Settings size={16} />
                <p>Account Setting</p>
              </Link>
            )}
            {isDemo ? (
              <button className="p-2 bg-primary/30 w-full rounded-md" onClick={() => router.push("/register?from=demo")}>
                <p className="text-primary">Create Account / Login</p>
              </button>
            ) : (
              <button
                onClick={handleLogOut}
                className="group p-2 bg-red-500/30 border border-red-500 w-full rounded-md flex items-center gap-2 justify-center hover:bg-red-500 transition-colors"
              >
                <LogOut
                  size={16}
                  className="text-red-500 group-hover:text-white transition-colors"
                />
                <p className="text-red-500 font-bold group-hover:text-white transition-colors">
                  Log Out
                </p>
              </button>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {isLoading && (
        <Dialog>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex gap-2 items-center">
                <Loader2 className="animate-spin" size={14} />
                <p className="text-[14px]">Logging out please wait...</p>
              </DialogTitle>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
