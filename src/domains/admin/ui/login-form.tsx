"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";

export function LoginForm({ csrf }: { csrf: string }) {
  const [state, action, pending] = useActionState(loginAction, {
    error: "",
    fields: {},
  });
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="csrf" value={csrf} />
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "login-error" : undefined}
        />
      </div>
      {state.error ? (
        <p
          id="login-error"
          role="alert"
          className="rounded-md bg-accent px-3 py-2 text-sm"
        >
          {state.error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
