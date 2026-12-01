import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { SessionsWorkspace } from "@/components/sessions/sessions-workspace";
import { isPhaseOneSimulation } from "@/lib/phase1-mode";

export const dynamic = "force-dynamic";
export default async function DashboardPage() {
  // Explicit, local synthetic mode; never read or write the real account.
  if (isPhaseOneSimulation()) return <SessionsWorkspace userId="phase1-synthetic-user" demo />;
  if (!isSupabaseConfigured) redirect("/login");
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login?reason=session");
  return <SessionsWorkspace userId={user.id} demo={false} />;
}
