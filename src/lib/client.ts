import { useEffect, useState } from "react";
import type { Account } from "./shop";

export async function request<T = unknown>(path: string, data?: object, method = "POST"): Promise<T> {
  const response = await fetch("/api/" + path, {
    method: data ? method : "GET",
    cache: "no-store",
    signal: path === "payments" || (path === "orders" && method === "POST") ? AbortSignal.timeout?.(30000) : undefined,
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Please try again.");
  return result;
}

export function useAccount() {
  const [account, setAccount] = useState<Account>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function run(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try { await action(); }
    catch (err) { setError(err instanceof Error ? err.message : "Please try again."); }
    finally { setBusy(false); }
  }
  async function refresh() {
    setAccount(await request<Account>("account"));
  }
  useEffect(() => {
    void run(refresh);
    const onShow = (event: PageTransitionEvent) => { if (event.persisted) location.reload(); };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);
  function logout() {
    void run(async () => {
      await request("account", { action: "logout" });
      location.replace("/");
    });
  }
  return { account, error, busy, run, refresh, logout };
}
