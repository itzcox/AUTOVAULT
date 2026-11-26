import { z } from "zod";

const localConfig = z.object({
  url: z.url().refine((value) => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return url.protocol === "http:" && ["127.0.0.1", "localhost"].includes(url.hostname)
      && url.pathname === "/" && !url.username && !url.password && !url.search && !url.hash;
  }),
  key: z.string().trim().min(1),
});

export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url && !key) return null;
  const result = localConfig.safeParse({ url, key });
  if (!result.success) throw new Error("Configure a loopback Supabase URL and its local publishable key.");
  return result.data;
}
