import "server-only";
import { cache } from "react";
import { appeler, supabaseConfigure } from "./api";
import type { Zikr } from "./types";

export const lireZikr = cache(async (id: string): Promise<Zikr | null> => {
  if (!/^[0-9a-f]{12}$/.test(id)) return null;
  if (!supabaseConfigure && process.env.NODE_ENV !== "production") {
    const { appelerDemo } = await import("./demo");
    return appelerDemo("wird_lire", { p_id: id });
  }
  return appeler("wird_lire", { p_id: id });
});
