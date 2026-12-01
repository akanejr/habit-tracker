import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AccountDeletion } from "@/components/account/account-deletion";
import { Brand } from "@/components/brand";
import Link from "next/link";
import { isPhaseOneSimulation } from "@/lib/phase1-mode";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  if (isPhaseOneSimulation()) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, created_at")
    .eq("id", user.id)
    .single();

  return (
    <div className="bloom-workspace theme-system">
      <header className="bloom-header">
        <Brand />
        <Link href="/dashboard" style={{fontSize:"13px",fontWeight:600,color:"var(--accent)",textDecoration:"none"}}>← Back to dashboard</Link>
      </header>
      <main className="bloom-main" style={{maxWidth:"640px"}}>
        <p className="bloom-kicker">Your account</p>
        <h1 style={{margin:"8px 0 24px"}}>Account settings</h1>

        <section className="bloom-panel" style={{marginBottom:"24px"}}>
          <p className="bloom-kicker" style={{marginBottom:"12px"}}>Profile information</p>
          <dl style={{display:"flex",flexDirection:"column",gap:"16px"}}>
            <div>
              <dt style={{fontSize:"12px",fontWeight:600,color:"var(--text-muted)",letterSpacing:"0.04em",textTransform:"uppercase",marginBottom:"4px"}}>Email</dt>
              <dd style={{fontSize:"15px",color:"var(--text)",margin:0}}>{user.email}</dd>
            </div>
            {profile?.display_name && (
              <div>
                <dt style={{fontSize:"12px",fontWeight:600,color:"var(--text-muted)",letterSpacing:"0.04em",textTransform:"uppercase",marginBottom:"4px"}}>Display name</dt>
                <dd style={{fontSize:"15px",color:"var(--text)",margin:0}}>{profile.display_name}</dd>
              </div>
            )}
            <div>
              <dt style={{fontSize:"12px",fontWeight:600,color:"var(--text-muted)",letterSpacing:"0.04em",textTransform:"uppercase",marginBottom:"4px"}}>Account created</dt>
              <dd style={{fontSize:"15px",color:"var(--text)",margin:0}}>
                {profile?.created_at ? new Date(profile.created_at).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" }) : "Unknown"}
              </dd>
            </div>
          </dl>
        </section>

        <AccountDeletion userId={user.id} email={user.email || ""} />
      </main>
    </div>
  );
}
