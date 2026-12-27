const stageLabel = {
  lead: "Lead",
  quoted: "Quoted",
  contracted: "Contracted",
  building: "Building",
  live: "Live",
  closed: "Closed",
} as const;

const contractLabel = { none: "None", sent: "Sent", signed: "Signed" } as const;
const paidLabel = {
  paid: "Paid",
  unpaid: "Unpaid",
  overdue: "Overdue",
} as const;

export function StageBadge({ value }: { value: keyof typeof stageLabel }) {
  return (
    <span className="desk-badge" data-kind="stage" data-value={value}>
      {stageLabel[value]}
    </span>
  );
}

export function ContractBadge({
  value,
}: {
  value: keyof typeof contractLabel;
}) {
  return (
    <span className="desk-badge" data-kind="contract" data-value={value}>
      {contractLabel[value]}
    </span>
  );
}

export function PaidBadge({ value }: { value: keyof typeof paidLabel }) {
  return (
    <span className="desk-badge" data-kind="paid" data-value={value}>
      {paidLabel[value]}
    </span>
  );
}
