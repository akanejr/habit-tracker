"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface AccountDeletionProps {
  userId: string;
  email: string;
}

export function AccountDeletion({ userId, email }: AccountDeletionProps) {
  const router = useRouter();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmationText, setConfirmationText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleDeleteAccount = async () => {
    if (confirmationText !== "DELETE MY ACCOUNT") {
      setError('Please type "DELETE MY ACCOUNT" to confirm account deletion.');
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch("/api/account/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ confirmation: confirmationText }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.partialSuccess) {
          setError(
            "Your account data has been deleted. Authentication deletion is being retried automatically. You will receive confirmation when complete."
          );
          setSuccess(true);
          return;
        }
        throw new Error(result.error || "Account deletion failed");
      }

      if (!result.success) {
        throw new Error("Account deletion failed");
      }

      setSuccess(true);

      setTimeout(() => {
        router.push("/");
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred during account deletion");
    } finally {
      setIsDeleting(false);
    }
  };

  if (success) {
    return (
      <section className="bloom-panel" style={{borderColor:"var(--success)",background:"var(--success-bg)"}}>
        <h2 style={{color:"var(--success)",marginBottom:"8px"}}>Account deleted successfully</h2>
        <p style={{color:"var(--text-secondary)"}}>
          Your account and all associated data have been permanently deleted. You will be redirected
          to the home page shortly.
        </p>
      </section>
    );
  }

  return (
    <section style={{marginTop:"32px"}}>
      <div style={{borderTop:"2px solid var(--danger)",borderRadius:"var(--radius-md) var(--radius-md) 0 0"}}>
        <div className="bloom-panel" style={{borderColor:"var(--danger)",background:"var(--danger-bg)",marginTop:"0",borderTopLeftRadius:0,borderTopRightRadius:0}}>
          <p className="bloom-kicker" style={{color:"var(--danger)!important",marginBottom:"12px"}}>Danger zone</p>
          <h2 style={{marginBottom:"12px",color:"var(--danger)"}}>Delete account</h2>
          <div style={{padding:"14px 16px",background:"rgba(200,68,58,0.1)",borderRadius:"var(--radius-sm)",marginBottom:"16px",border:"1px solid rgba(200,68,58,0.3)"}}>
            <p style={{fontSize:"13px",color:"var(--error)",marginBottom:"8px"}}>
              <strong>Warning:</strong> This action is permanent and cannot be undone.
            </p>
            <p style={{fontSize:"13px",color:"var(--text-secondary)",marginBottom:"8px"}}>
              Deleting your account will permanently remove:
            </p>
            <ul style={{listStyle:"none",padding:0,margin:0,display:"flex",flexDirection:"column",gap:"6px"}}>
              <li style={{fontSize:"12px",color:"var(--text-secondary)",paddingLeft:"16px",position:"relative"}}><span style={{position:"absolute",left:0}}>·</span> Your profile and display name</li>
              <li style={{fontSize:"12px",color:"var(--text-secondary)",paddingLeft:"16px",position:"relative"}}><span style={{position:"absolute",left:0}}>·</span> All your habits and habit history</li>
              <li style={{fontSize:"12px",color:"var(--text-secondary)",paddingLeft:"16px",position:"relative"}}><span style={{position:"absolute",left:0}}>·</span> All session data and logs</li>
              <li style={{fontSize:"12px",color:"var(--text-secondary)",paddingLeft:"16px",position:"relative"}}><span style={{position:"absolute",left:0}}>·</span> All goal versions and progress</li>
            </ul>
          </div>

          {!showConfirmation ? (
            <button
              onClick={() => setShowConfirmation(true)}
              style={{background:"var(--danger)",color:"#fff",border:"1px solid var(--danger)",borderRadius:"var(--radius-sm)",padding:"10px 20px",fontSize:"13px",fontWeight:600,cursor:"pointer"}}
            >
              Delete my account
            </button>
          ) : (
            <div style={{display:"flex",flexDirection:"column",gap:"14px"}}>
              <div>
                <label
                  htmlFor="confirmation"
                  style={{display:"block",fontSize:"13px",fontWeight:600,color:"var(--text)",marginBottom:"8px"}}
                >
                  To confirm deletion, type <strong style={{color:"var(--danger)"}}>DELETE</strong> below:
                </label>
                <input
                  id="confirmation"
                  type="text"
                  value={confirmationText}
                  onChange={(e) => setConfirmationText(e.target.value)}
                  placeholder="Type DELETE MY ACCOUNT to confirm"
                  disabled={isDeleting}
                  style={{width:"100%",padding:"12px 14px",fontSize:"14px",color:"var(--text)",background:"var(--bg)",border:"1px solid var(--danger)",borderRadius:"var(--radius-sm)"}}
                />
              </div>

              {error && (
                <div style={{padding:"12px 14px",background:"var(--error-bg)",border:"1px solid var(--error)",borderRadius:"var(--radius-sm)"}}>
                  <p style={{fontSize:"13px",color:"var(--error)",margin:0}}>{error}</p>
                </div>
              )}

              <div style={{display:"flex",gap:"10px"}}>
                <button
                  onClick={handleDeleteAccount}
                  disabled={isDeleting || confirmationText !== "DELETE"}
                  style={{flex:1,background:"var(--danger)",color:"#fff",border:"1px solid var(--danger)",borderRadius:"var(--radius-sm)",padding:"12px 16px",fontSize:"13px",fontWeight:600,cursor:"pointer",opacity:isDeleting || confirmationText !== "DELETE" ? 0.5 : 1}}
                >
                  {isDeleting ? "Deleting..." : "Permanently delete account"}
                </button>
                <button
                  onClick={() => {
                    setShowConfirmation(false);
                    setConfirmationText("");
                    setError(null);
                  }}
                  disabled={isDeleting}
                  style={{flex:1,background:"var(--surface)",color:"var(--text)",border:"1px solid var(--border)",borderRadius:"var(--radius-sm)",padding:"12px 16px",fontSize:"13px",fontWeight:600,cursor:"pointer"}}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
