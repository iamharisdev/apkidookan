"use client";
import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { useFormStatus } from "react-dom";
import { login } from "../actions";

function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn-primary w-full" disabled={pending}>{pending ? "Checking..." : "Login"}</button>;
}

function LoginForm() {
  const next = useSearchParams().get("next") ?? "";
  const [error, action] = useActionState(login, null);
  return (
    <div className="container-x flex justify-center py-16">
      <form action={action} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">🔒 Admin login</h1>
        <input type="hidden" name="next" value={next} />
        <input type="password" name="password" placeholder="Password" className="input" autoFocus required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Submit />
      </form>
    </div>
  );
}

export default function AdminLogin() {
  return <Suspense><LoginForm /></Suspense>;
}
