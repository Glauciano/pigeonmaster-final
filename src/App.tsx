import { useEffect, useState } from "react";
import { Landing } from "./components/Landing";
import { Auth } from "./components/Auth";
import { Dashboard } from "./components/Dashboard";
import * as db from "./lib/db";
import type { User } from "./lib/db";

type Phase =
  | "loading"
  | "landing"
  | "auth-signup"
  | "auth-signin"
  | "swap-to-dash"
  | "swap-to-landing"
  | "dash";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");

  useEffect(() => {
    let mounted = true;

    (async () => {
      const u = await db.getUser();
      if (!mounted) return;
      setUser(u);
      setPhase(u ? "dash" : "landing");
    })();

    const off = db.onAuth((u) => {
      setUser(u);
      setPhase((cur) => {
        if (cur === "swap-to-dash" || cur === "swap-to-landing") return cur;
        return u ? "dash" : "landing";
      });
    });

    return () => {
      mounted = false;
      off();
    };
  }, []);

  function goDash(u: User) {
    setUser(u);
    setPhase("swap-to-dash");
    window.setTimeout(() => setPhase("dash"), 320);
  }

  async function handleSignOut() {
    setPhase("swap-to-landing");
    try {
      await db.signOut();
    } finally {
      window.setTimeout(() => {
        setUser(null);
        setPhase("landing");
      }, 320);
    }
  }

  const swapping =
    phase === "swap-to-dash" || phase === "swap-to-landing";

  if (phase === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0f1c]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1a2438] border-t-[#f5b50a]" />
      </div>
    );
  }

  return (
    <div
      className="transition-opacity duration-300"
      style={{ opacity: swapping ? 0 : 1 }}
    >
      {phase === "dash" && user ? (
        <Dashboard user={user} onSignOut={handleSignOut} />
      ) : phase === "auth-signup" || phase === "auth-signin" ? (
        <Auth
          key={phase}
          initialMode={phase === "auth-signin" ? "signin" : "signup"}
          onSuccess={goDash}
          onBack={() => setPhase("landing")}
        />
      ) : (
        <Landing
          onSignup={() => setPhase("auth-signup")}
          onSignin={() => setPhase("auth-signin")}
        />
      )}
    </div>
  );
}