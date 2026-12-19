"use client";

import { useState, type FormEvent } from "react";
import { request } from "@/lib/client";
import { Consent, ErrorNote } from "./Fields";

type Mode = "login" | "signup" | "reset" | "staff";
const titles = { login: "Sign in", signup: "Create account", reset: "Reset password", staff: "Staff sign in" };

export function Auth({ initial = "login", destination = "/account" }: { initial?: Mode; destination?: string }) {
  const [mode, setMode] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  function switchTo(value: Mode) {
    setMode(value);
    setError("");
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      const result = await request<{ recovery?: string }>("account", {
        ...Object.fromEntries(fields), action: mode, accept: fields.has("accept"),
      });
      if (result.recovery) setCode(result.recovery);
      else location.replace(destination);
    } catch (err) {
      setError((err as Error).message);
    } finally { setBusy(false); }
  }
  if (code) return (
    <div className="panel stack">
      <h2>Save your recovery code</h2>
      <p>Keep this one-time code somewhere private. You’ll need it to reset your password. It’s shown only once.</p>
      <code className="recovery">{code}</code>
      <a className="action" href={destination}>{destination === "/checkout" ? "Continue to delivery" : "Continue"}</a>
    </div>
  );
  return (
    <form key={mode} className="panel stack" onSubmit={submit}>
      {mode !== "staff" && <div className="tabs">
        <button type="button" aria-label="Use existing account" aria-pressed={mode !== "signup"} onClick={() => switchTo("login")}>Sign in</button>
        <button type="button" aria-pressed={mode === "signup"} onClick={() => switchTo("signup")}>Sign up</button>
      </div>}
      {mode === "signup" && <label>Full name<input name="name" required autoComplete="name" minLength={2} maxLength={90} /></label>}
      {mode === "staff" ? <label>Staff access key<input name="key" type="password" autoComplete="current-password" required /></label> : <>
        <label>Email address<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
        {mode === "reset" && <label>Recovery code<input name="recovery" required autoComplete="off" /></label>}
        <label>{mode === "reset" ? "New password" : "Password"}<input name="password" type="password" required minLength={mode === "login" ? 1 : 10} maxLength={128} autoComplete={mode === "login" ? "current-password" : "new-password"} />
          {mode !== "login" && <small>Use at least 10 characters.</small>}
        </label>
        {mode === "login" && <button type="button" className="text-button" onClick={() => switchTo("reset")}>Forgot password?</button>}
        {mode === "signup" && <Consent />}
      </>}
      <ErrorNote message={error} />
      <button disabled={busy} className="action">{busy ? "Please wait…" : titles[mode]}</button>
    </form>
  );
}
