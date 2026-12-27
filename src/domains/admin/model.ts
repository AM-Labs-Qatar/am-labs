export const paidStatuses = ["paid", "unpaid", "overdue"] as const;
export const projectStatuses = ["active", "paused", "archived"] as const;
export const clientStages = [
  "lead",
  "quoted",
  "contracted",
  "building",
  "live",
  "closed",
] as const;
export const contractStatuses = ["none", "sent", "signed"] as const;
export const intakeLocales = ["en", "ar"] as const;
export const deskSorts = [
  "name",
  "stage",
  "contract",
  "contact",
  "paid",
  "updated",
] as const;

export type PaidStatus = (typeof paidStatuses)[number];
export type ProjectStatus = (typeof projectStatuses)[number];
export type ClientStage = (typeof clientStages)[number];
export type ContractStatus = (typeof contractStatuses)[number];
export type IntakeLocale = (typeof intakeLocales)[number];
export type DeskSort = (typeof deskSorts)[number];

export type Client = {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  paidStatus: PaidStatus;
  stage: ClientStage;
  contractStatus: ContractStatus;
  quoteUrl: string;
  idea: string;
  example: string;
  extra: string;
  budget: string;
  locale: IntakeLocale;
  createdAt: string;
  updatedAt: string;
};

export type Project = {
  id: string;
  clientId: string;
  name: string;
  url: string;
  repoUrl: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
};

export type Payment = {
  id: string;
  clientId: string;
  amount: number;
  currency: string;
  status: PaidStatus;
  dueDate: string | null;
  paidAt: string | null;
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type Note = {
  id: string;
  clientId: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

export type ClientInput = {
  name: string;
  contactName: string;
  email: string;
  phone: string;
  paidStatus: PaidStatus;
  stage: ClientStage;
  contractStatus: ContractStatus;
  quoteUrl: string;
  idea?: string;
  example?: string;
  extra?: string;
  budget?: string;
  locale?: IntakeLocale;
};

export type ProjectInput = {
  name: string;
  url: string;
  repoUrl: string;
  status: ProjectStatus;
};

export type PaymentInput = {
  amount: number;
  currency: string;
  status: PaidStatus;
  dueDate: string | null;
  note: string;
};

export type ClientStats = {
  paid: { currency: string; amount: number }[];
  outstanding: { currency: string; amount: number }[];
  activeProjects: number;
  lastPayment: { paidAt: string; amount: number; currency: string } | null;
};

export type DeskQuery = {
  q: string;
  paidStatus: string;
  stage: string;
  page: number;
  limit: number;
  offset: number;
  per: number;
  sort: DeskSort | "";
  dir: "asc" | "desc";
};

export type FieldErrors = Record<string, string>;
export type FormState = { error: string; fields: FieldErrors; next?: string };
export const emptyForm: FormState = { error: "", fields: {} };

export function isPaidStatus(value: unknown): value is PaidStatus {
  return (
    typeof value === "string" && paidStatuses.includes(value as PaidStatus)
  );
}

export function isProjectStatus(value: unknown): value is ProjectStatus {
  return (
    typeof value === "string" &&
    projectStatuses.includes(value as ProjectStatus)
  );
}

export function isClientStage(value: unknown): value is ClientStage {
  return (
    typeof value === "string" && clientStages.includes(value as ClientStage)
  );
}

export function isContractStatus(value: unknown): value is ContractStatus {
  return (
    typeof value === "string" &&
    contractStatuses.includes(value as ContractStatus)
  );
}

export function isIntakeLocale(value: unknown): value is IntakeLocale {
  return (
    typeof value === "string" && intakeLocales.includes(value as IntakeLocale)
  );
}

export function isSort(value: string): value is DeskSort {
  return deskSorts.includes(value as DeskSort);
}
