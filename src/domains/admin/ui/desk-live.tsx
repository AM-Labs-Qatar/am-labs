"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Badge } from "@/shared/ui/badge";
import type { Note, PaidStatus } from "@/domains/admin/model";

type PendingNote = {
  key: string;
  clientId: string;
  op: "add" | "edit" | "delete";
  id?: string;
  body?: string;
  createdAt: string;
};

type StageNote = {
  clientId: string;
  op: "add" | "edit" | "delete";
  id?: string;
  body?: string;
};

type Live = {
  paid: Record<string, PaidStatus>;
  pendingNotes: PendingNote[];
  stagePaid: (clientId: string) => () => void;
  clearPaid: (clientId: string) => void;
  stageNote: (note: StageNote) => () => void;
  reconcileNotes: (clientId: string, server: Note[]) => void;
};

const DeskLiveContext = createContext<Live | null>(null);

function sameNotes(left: PendingNote[], right: PendingNote[]) {
  return (
    left.length === right.length &&
    left.every((item, index) => item === right[index])
  );
}

export function DeskLive({ children }: { children: ReactNode }) {
  const [paid, setPaid] = useState<Record<string, PaidStatus>>({});
  const [pendingNotes, setPendingNotes] = useState<PendingNote[]>([]);
  const live = useMemo<Live>(
    () => ({
      paid,
      pendingNotes,
      stagePaid(clientId) {
        setPaid((current) => ({ ...current, [clientId]: "paid" }));
        return () =>
          setPaid((current) => {
            if (!(clientId in current)) return current;
            const next = { ...current };
            delete next[clientId];
            return next;
          });
      },
      clearPaid(clientId) {
        setPaid((current) => {
          if (!(clientId in current)) return current;
          const next = { ...current };
          delete next[clientId];
          return next;
        });
      },
      stageNote(note) {
        const key = crypto.randomUUID();
        const pending: PendingNote = {
          ...note,
          key,
          createdAt: new Date().toISOString(),
        };
        setPendingNotes((current) => [...current, pending]);
        return () =>
          setPendingNotes((current) =>
            current.filter((item) => item.key !== key),
          );
      },
      reconcileNotes(clientId, server) {
        setPendingNotes((current) => {
          const next = current.filter((item) => {
            if (item.clientId !== clientId) return true;
            if (item.op === "delete")
              return server.some((note) => note.id === item.id);
            if (item.op === "edit")
              return !server.some(
                (note) => note.id === item.id && note.body === item.body,
              );
            return !server.some((note) => note.body === item.body);
          });
          return sameNotes(current, next) ? current : next;
        });
      },
    }),
    [paid, pendingNotes],
  );
  return (
    <DeskLiveContext.Provider value={live}>{children}</DeskLiveContext.Provider>
  );
}

export function useDeskLive() {
  const live = useContext(DeskLiveContext);
  if (!live) throw new Error("Desk live state is missing.");
  return live;
}

const paidLabel = {
  paid: "Paid",
  unpaid: "Unpaid",
  overdue: "Overdue",
} as const;

export function LiveBadge({
  clientId,
  status,
}: {
  clientId: string;
  status: PaidStatus;
}) {
  const live = useDeskLive();
  const shown = shownPaid(status, clientId, live.paid);
  const variant = shown === "paid" ? "default" : "outline";
  return (
    <Badge
      variant={variant}
      className={
        shown === "overdue"
          ? "border-primary bg-accent text-primary"
          : undefined
      }
    >
      {paidLabel[shown]}
    </Badge>
  );
}

export function shownPaid(
  status: PaidStatus,
  clientId: string,
  paid: Record<string, PaidStatus>,
) {
  return paid[clientId] ?? status;
}

export function shownNotes(
  server: Note[],
  pending: PendingNote[],
  clientId: string,
): Note[] {
  const deleted = new Set(
    pending
      .filter((item) => item.clientId === clientId && item.op === "delete")
      .map((item) => item.id),
  );
  const edited = new Map(
    pending
      .filter(
        (item) => item.clientId === clientId && item.op === "edit" && item.id,
      )
      .map((item) => [item.id, item.body ?? ""]),
  );
  const added = pending.filter(
    (item) => item.clientId === clientId && item.op === "add",
  );
  return [
    ...added.map((item) => ({
      id: item.key,
      clientId,
      body: item.body ?? "",
      createdAt: item.createdAt,
      updatedAt: item.createdAt,
    })),
    ...server
      .filter((note) => !deleted.has(note.id))
      .map((note) =>
        edited.has(note.id)
          ? { ...note, body: edited.get(note.id) ?? note.body }
          : note,
      ),
  ];
}
