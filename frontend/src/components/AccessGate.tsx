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

  const field =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

  return (
    <main className="flex min-h-full items-center justify-center bg-slate-50 p-4">
      <form onSubmit={signIn} className="grid w-full max-w-sm gap-3 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-xl font-semibold text-slate-900">Sign in</h1>
        <input className={field} name="username" placeholder="Username" autoComplete="username" required />
        <input className={field} name="password" type="password" placeholder="Password" autoComplete="current-password" required />
        <button type="submit" className="rounded-lg bg-teal-700 px-3 py-2 font-medium text-white hover:bg-teal-800">
          Sign in
        </button>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      </form>
    </main>
  );
}
