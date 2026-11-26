import "server-only";
import { sessionClient } from "@/lib/supabase/server";

export async function accountSession() {
  const client = await sessionClient();
  if (!client) return { configured: false } as const;
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return { configured: true, user: null } as const;
  const membership = await client.from("staff_memberships")
    .select("role").eq("user_id", data.user.id).maybeSingle();
  if (membership.error) throw new Error("Account permissions could not be checked.");
  return { configured: true, user: data.user, role: membership.data?.role ?? "customer" } as const;
}
