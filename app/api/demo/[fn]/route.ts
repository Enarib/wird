import { supabaseConfigure } from "@/lib/api";
import { estFonction } from "@/lib/demo";

export async function POST(req: Request, { params }: { params: Promise<{ fn: string }> }) {
  const { fn } = await params;
  if (process.env.NODE_ENV === "production" || supabaseConfigure || !estFonction(fn)) {
    return Response.json({ message: "Introuvable" }, { status: 404 });
  }
  const { appelerDemo } = await import("@/lib/demo");
  try {
    return Response.json(await appelerDemo(fn, await req.json()));
  } catch (e) {
    return Response.json({ message: String(e) }, { status: 400 });
  }
}
