"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { sessionClient } from "@/lib/supabase/server";

const credentials = z.object({
  email: z.string().trim().max(254).pipe(z.email()),
  password: z.string().min(12).max(72).refine((value) => Buffer.byteLength(value) <= 72),
});

export async function authenticate(formData: FormData) {
  const intent = formData.get("intent");
  const details = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!details.success || (intent !== "sign-in" && intent !== "register")) {
    redirect("/account?status=invalid");
  }
  const client = await sessionClient({ writable: true });
  if (!client) redirect("/account?status=unavailable");

  if (intent === "register") {
    const { data, error } = await client.auth.signUp(details.data);
    if (error) redirect("/account?status=register-error");
    redirect(data.session ? "/account" : "/account?status=confirm");
  }
  const { error } = await client.auth.signInWithPassword(details.data);
  redirect(error ? "/account?status=sign-in-error" : "/account");
}

export async function signOut() {
  const client = await sessionClient({ writable: true });
  const result = await client?.auth.signOut({ scope: "local" });
  redirect(result?.error ? "/account?status=sign-out-error" : "/");
}
