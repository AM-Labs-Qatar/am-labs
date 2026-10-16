"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";

export function LoginForm({ csrf }: { csrf: string }) {
  const [state, action, pending] = useActionState(loginAction, { error: "", fields: {} });
  return (
    <form action={action} className="admin-form">
      <input type="hidden" name="csrf" value={csrf} />
      <label className="admin-field" htmlFor="password">
        <span>Password</span>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "login-error" : undefined}
        />
      </label>
      {state.error ? (
        <p id="login-error" role="alert" className="admin-alert">
          {state.error}
        </p>
      ) : null}
      <button className="admin-button" type="submit" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}
