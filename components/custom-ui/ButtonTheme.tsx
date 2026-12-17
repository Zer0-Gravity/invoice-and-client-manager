import { useTheme } from "next-themes";
import { Switch } from "../ui/switch";
import { useEffect, useState } from "react";

export default function ButtonTheme() {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState<boolean>(false);

  //Prevent any hydration caused by next theme
  useEffect(() => setMounted(true), []);

  return (
    <Switch
      checked={mounted && resolvedTheme === "dark"}
      onCheckedChange={() =>
        setTheme(resolvedTheme === "dark" ? "light" : "dark")
      }
      disabled={!mounted}
    />
  );
}
