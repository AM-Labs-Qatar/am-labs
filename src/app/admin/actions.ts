"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminPath } from "@/domains/admin/format";
import {
  csrfOk,
  loginCsrfOk,
  requirePageSession,
  secureCookie,
} from "@/domains/admin/auth/guard";
import type {
  ClientInput,
  FormState,
  PaymentInput,
  ProjectInput,
} from "@/domains/admin/model";
import { emptyForm } from "@/domains/admin/model";
import { verifyPassword } from "@/domains/admin/auth/password";
import {
  clearLoginFailures,
  loginIsLocked,
  recordLoginFailure,
} from "@/domains/admin/rate-limit";
import {
  createClient,
  createNote,
  createPayment,
  createProject,
  deleteClient,
  deleteNote,
  deletePayment,
  deleteProject,
  markClientPaid,
  updateClient,
  updateNote,
  updatePayment,
  updateProject,
} from "@/domains/admin/repository";
import {
  LOGIN_CSRF_COOKIE,
  SESSION_COOKIE,
  passwordHash,
  sessionCookie,
  signSession,
  sessionSecret,
} from "@/domains/admin/auth/session";
import {
  clientFromForm,
  noteFromForm,
  paymentFromForm,
  projectFromForm,
  validatePayment,
} from "@/domains/admin/validate";

function failed(error: string, fields: FormState["fields"] = {}): FormState {
  return { error, fields };
}

function rethrowRedirect(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")
  ) {
    throw error;
  }
}

async function actionIp() {
  const headerList = await headers();
  return (
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim().slice(0, 64) ||
    "unknown"
  );
}

async function signedIn(form: FormData) {
  const session = await requirePageSession();
  if (!(await csrfOk(session, form))) return null;
  return session;
}

function clientPath(clientId: string) {
  return `/admin/clients/${clientId}/`;
}

function destination(_form: FormData, clientId: string): FormState {
  return {
    error: "",
    fields: {},
    next: clientId ? clientPath(clientId) : "/admin/clients/",
  };
}

export type PaidResult =
  | { ok: true }
  | { ok: false; notice: "expired" | "missing" | "amount" | "save" };

export async function loginAction(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  if (!(await loginCsrfOk(form)))
    return failed("The form expired. Reload and try again.");
  const password = String(form.get("password") ?? "");
  const ip = await actionIp();
  let matches = false;
  try {
    matches = await verifyPassword(password, passwordHash());
  } catch (error) {
    console.error(
      error instanceof Error
        ? error.message
        : "Admin password is not configured.",
    );
  }
  const locked = await loginIsLocked(ip).catch((error: unknown) => {
    console.error(
      error instanceof Error
        ? error.message
        : "Could not read the login limit.",
    );
    return true;
  });
  if (locked || !matches) {
    if (!locked) {
      try {
        await recordLoginFailure(ip);
      } catch (error) {
        console.error(
          error instanceof Error
            ? error.message
            : "Could not record a login failure.",
        );
      }
    }
    return failed("Could not sign in.");
  }
  try {
    await clearLoginFailures(ip);
    const jar = await cookies();
    const { token } = signSession(sessionSecret());
    jar.set(SESSION_COOKIE, token, sessionCookie(await secureCookie()));
    jar.set(LOGIN_CSRF_COOKIE, "", {
      ...sessionCookie(await secureCookie()),
      maxAge: 0,
    });
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "Could not start a session.",
    );
    return failed("Could not sign in.");
  }
  redirect("/admin/clients/");
}

export async function logoutAction(form: FormData) {
  const session = await signedIn(form);
  if (!session) redirect("/admin/login/");
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", {
    ...sessionCookie(await secureCookie()),
    maxAge: 0,
  });
  redirect("/admin/login/");
}

export async function saveClientAction(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  if (!(await signedIn(form)))
    return failed("The form expired. Reload and try again.");
  const parsed = clientFromForm(form);
  if (
    !parsed.value?.name ||
    !parsed.value.paidStatus ||
    !parsed.value.stage ||
    !parsed.value.contractStatus ||
    parsed.value.quoteUrl === undefined ||
    parsed.value.contactName === undefined ||
    parsed.value.email === undefined ||
    parsed.value.phone === undefined
  ) {
    return failed("Check the fields.", parsed.errors);
  }
  const id = String(form.get("id") ?? "");
  try {
    const saved = id
      ? await updateClient(id, parsed.value as ClientInput)
      : await createClient(parsed.value as ClientInput);
    if (!saved) return failed("That client was not found.");
    revalidatePath("/admin");
    if (id) return { error: "", fields: {}, next: clientPath(saved.id) };
    return destination(form, saved.id);
  } catch (error) {
    rethrowRedirect(error);
    console.error(
      error instanceof Error ? error.message : "Could not save the client.",
    );
    return failed("Could not save the client.");
  }
  return emptyForm;
}

export async function saveProjectAction(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  if (!(await signedIn(form)))
    return failed("The form expired. Reload and try again.");
  const clientId = String(form.get("clientId") ?? "");
  const parsed = projectFromForm(form);
  if (
    !parsed.value?.name ||
    !parsed.value.status ||
    parsed.value.url === undefined ||
    parsed.value.repoUrl === undefined
  ) {
    return failed("Check the fields.", parsed.errors);
  }
  const id = String(form.get("id") ?? "");
  try {
    const saved = id
      ? await updateProject(clientId, id, parsed.value)
      : await createProject(clientId, parsed.value as ProjectInput);
    if (!saved) return failed("That record was not found.");
    revalidatePath("/admin");
    return destination(form, clientId);
  } catch (error) {
    rethrowRedirect(error);
    console.error(
      error instanceof Error ? error.message : "Could not save the project.",
    );
    return failed("Could not save the project.");
  }
  return emptyForm;
}

export async function savePaymentAction(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  if (!(await signedIn(form)))
    return failed("The form expired. Reload and try again.");
  const clientId = String(form.get("clientId") ?? "");
  const parsed = paymentFromForm(form);
  if (
    parsed.value?.amount === undefined ||
    !parsed.value.currency ||
    !parsed.value.status ||
    parsed.value.dueDate === undefined ||
    parsed.value.note === undefined
  ) {
    return failed("Check the fields.", parsed.errors);
  }
  const id = String(form.get("id") ?? "");
  try {
    const saved = id
      ? await updatePayment(clientId, id, parsed.value)
      : await createPayment(clientId, parsed.value as PaymentInput);
    if (!saved) return failed("That record was not found.");
    revalidatePath("/admin");
    return destination(form, clientId);
  } catch (error) {
    rethrowRedirect(error);
    console.error(
      error instanceof Error ? error.message : "Could not save the payment.",
    );
    return failed("Could not save the payment.");
  }
  return emptyForm;
}

export async function saveNoteAction(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  if (!(await signedIn(form)))
    return failed("The form expired. Reload and try again.");
  const clientId = String(form.get("clientId") ?? "");
  const parsed = noteFromForm(form);
  if (!parsed.value) return failed("Check the fields.", parsed.errors);
  const id = String(form.get("id") ?? "");
  try {
    const saved = id
      ? await updateNote(clientId, id, parsed.value.body)
      : await createNote(clientId, parsed.value.body);
    if (!saved) return failed("That record was not found.");
    revalidatePath("/admin");
    return destination(form, clientId);
  } catch (error) {
    rethrowRedirect(error);
    console.error(
      error instanceof Error ? error.message : "Could not save the note.",
    );
    return failed("Could not save the note.");
  }
  return emptyForm;
}

export async function deleteRecordAction(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  if (!(await signedIn(form)))
    return failed("The form expired. Reload and try again.");
  const kind = String(form.get("kind") ?? "");
  const clientId = String(form.get("clientId") ?? "");
  const id = String(form.get("id") ?? "");
  try {
    const removed =
      kind === "client"
        ? await deleteClient(id)
        : kind === "project"
          ? await deleteProject(clientId, id)
          : kind === "payment"
            ? await deletePayment(clientId, id)
            : kind === "note"
              ? await deleteNote(clientId, id)
              : false;
    if (!removed) return failed("That record was not found.");
    revalidatePath("/admin");
    if (kind === "client")
      return { error: "", fields: {}, next: "/admin/clients/" };
    return destination(form, clientId);
  } catch (error) {
    rethrowRedirect(error);
    console.error(
      error instanceof Error ? error.message : "Could not delete the record.",
    );
    return failed("Could not delete the record.");
  }
  return emptyForm;
}

export async function markPaidAction(form: FormData): Promise<PaidResult> {
  if (!(await signedIn(form))) return { ok: false, notice: "expired" };
  const clientId = String(form.get("clientId") ?? "");
  const raw = String(form.get("amount") ?? "").trim();
  const minor = /^\d+(\.\d{1,2})?$/.test(raw)
    ? Math.round(Number(raw) * 100)
    : Number.NaN;
  const parsed = validatePayment({
    amount: minor,
    currency: "QAR",
    status: "paid",
    dueDate: null,
    note: "",
  });
  if (!parsed.value?.amount || parsed.value.amount <= 0)
    return { ok: false, notice: "amount" };
  try {
    const saved = await markClientPaid(clientId, {
      amount: parsed.value.amount,
      currency: "QAR",
    });
    if (!saved) return { ok: false, notice: "missing" };
    revalidatePath("/admin");
  } catch (error) {
    console.error(
      error instanceof Error
        ? error.message
        : "Could not mark the client paid.",
    );
    return { ok: false, notice: "save" };
  }
  return { ok: true };
}

export async function markPaidFormAction(form: FormData): Promise<void> {
  const clientId = String(form.get("clientId") ?? "");
  const result = await markPaidAction(form);
  const path = clientId ? clientPath(clientId) : "/admin/clients/";
  if (!result.ok) redirect(adminPath(path, { notice: result.notice }));
  redirect(path);
}
