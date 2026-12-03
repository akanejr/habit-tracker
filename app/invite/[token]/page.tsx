"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { acceptInvitation } from "@/lib/partners/client";

export default function InvitePage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;
  
  const [status, setStatus] = useState<"loading" | "success" | "error" | "auth">("loading");
  const [message, setMessage] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      const client = createClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        setStatus("auth");
        setMessage("Please log in to accept this invitation");
        setCheckingAuth(false);
        return;
      }

      // User is authenticated, accept the invitation
      try {
        await acceptInvitation(client, token);
        setStatus("success");
        setMessage("Partnership established! Redirecting to your dashboard...");
        
        // Redirect after 2 seconds
        setTimeout(() => {
          router.push("/dashboard?view=partners");
        }, 2000);
      } catch (error: any) {
        setStatus("error");
        setMessage(error.message || "Failed to accept invitation. It may be expired or already used.");
      }
      
      setCheckingAuth(false);
    }

    if (token) {
      void checkAuth();
    }
  }, [token, router]);

  if (checkingAuth) {
    return (
      <div className="bloom-invite-page">
        <div className="bloom-invite-card">
          <div className="bloom-invite-loading">
            <div className="bloom-invite-spinner" />
            <p>Checking invitation...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bloom-invite-page">
      <div className="bloom-invite-card">
        {status === "auth" && (
          <>
            <div className="bloom-invite-icon">🔐</div>
            <h1>Authentication Required</h1>
            <p>{message}</p>
            <div className="bloom-invite-actions">
              <button
                className="bloom-invite-btn bloom-invite-btn-primary"
                onClick={() => router.push(`/login?redirect=/invite/${token}`)}
              >
                Log In
              </button>
              <button
                className="bloom-invite-btn bloom-invite-btn-secondary"
                onClick={() => router.push(`/signup?redirect=/invite/${token}`)}
              >
                Sign Up
              </button>
            </div>
          </>
        )}
        
        {status === "loading" && (
          <>
            <div className="bloom-invite-loading">
              <div className="bloom-invite-spinner" />
              <p>Accepting invitation...</p>
            </div>
          </>
        )}
        
        {status === "success" && (
          <>
            <div className="bloom-invite-icon">🎉</div>
            <h1>Partnership Established!</h1>
            <p>{message}</p>
          </>
        )}
        
        {status === "error" && (
          <>
            <div className="bloom-invite-icon">❌</div>
            <h1>Invitation Error</h1>
            <p>{message}</p>
            <button
              className="bloom-invite-btn bloom-invite-btn-primary"
              onClick={() => router.push("/dashboard")}
            >
              Go to Dashboard
            </button>
          </>
        )}
      </div>
    </div>
  );
}
