import { authorizeApi } from "@/domains/admin/auth/guard";
import { jsonError } from "@/domains/admin/http";
import type { FieldErrors } from "@/domains/admin/model";

export async function gate(request: Request) {
  return authorizeApi(request);
}

export function invalid(id: string, errors: FieldErrors) {
  return jsonError(400, "invalid", "Check the fields.", id, errors);
}

export function missing(id: string, label: string) {
  return jsonError(404, "not_found", `${label} was not found.`, id);
}
