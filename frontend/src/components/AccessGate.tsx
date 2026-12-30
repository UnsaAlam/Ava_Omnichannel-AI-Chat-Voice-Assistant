"use client";

import { FormEvent, ReactNode, useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { accessHeader, saveAccess } from "@/lib/access";
import { API_URL } from "@/lib/chat";

// Staff pages have their own sign-in; the privacy notice stays readable.
const OPEN_PAGES = ["/admin", "/team", "/privacy"];

export default function AccessGate({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [allowed, setAllowed] = useState(false);
  const [error, setError] = useState("");

  const check = useCallback(async (): Promise<number> => {
    try {
      const r = await fetch(`${API_URL}/api/access`, { headers: accessHeader() });
      setAllowed(r.ok);
      return r.status;
    } catch {
      return 0;
    }
  }, []);

  useEffect(() => {
    if (accessHeader()["X-Site-Access"]) void check();
  }, [check]);

  if (allowed || OPEN_PAGES.some((p) => path.startsWith(p))) return <>{children}</>;

  async function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    saveAccess(String(form.get("username")), String(form.get("password")));
    const status = await check();
    if (status === 401) setError("Wrong username or password.");
    else if (status !== 200) setError("Can't sign in right now. Please try again.");
  }

  return (
    <form onSubmit={signIn} style={{ maxWidth: 320, margin: "15vh auto", display: "grid", gap: 12, padding: 16 }}>
      <h1>Sign in</h1>
      <input name="username" placeholder="Username" autoComplete="username" required />
      <input name="password" type="password" placeholder="Password" autoComplete="current-password" required />
      <button type="submit">Sign in</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
