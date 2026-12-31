"use client";

import { useActionState } from "react";
import { signIn, signOut } from "@/app/admin/actions";
import { Field } from "./ui";

export function LoginForm() {
  const [error, action, busy] = useActionState(signIn, "");
  return (
    <form action={action}>
      <div><h1>Al Ghazi CRM</h1><p className="mut" style={{ marginTop: 7, fontSize: 16.5 }}>Sign in to see your leads, chats and visits.</p></div>
      <Field label="Email"><input name="email" type="email" autoComplete="username" required autoFocus /></Field>
      <Field label="Password"><input name="password" type="password" autoComplete="current-password" required /></Field>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="b go big" disabled={busy}>{busy ? "Signing in" : "Sign in"}</button>
      <p className="note">Forgot the password? Ask Kunai Flow to set a new one.</p>
    </form>
  );
}

export function SignOutBox() {
  return (
    <div className="box">
      <div><h1>No access yet</h1><p className="mut" style={{ marginTop: 7, fontSize: 16.5 }}>This login works, but it is not on the team list of the CRM. Ask the owner to add your email in Settings.</p></div>
      <form action={signOut} style={{ margin: 0, width: "auto" }}><button className="b line big">Sign out</button></form>
    </div>
  );
}
