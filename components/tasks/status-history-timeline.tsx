import { StatusHistoryEntryDTO } from "@/lib/types";
import StatusBadge from "./status-badge";

type Props = {
  entries: StatusHistoryEntryDTO[];
};

export default function StatusHistoryTimeline({ entries }: Props) {
  return (
    <div style={{ borderLeft: "2px solid #e5e7eb", paddingLeft: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
      {entries.map((entry) => (
        <div key={entry.id} style={{ position: "relative" }}>
          <div
            style={{
              position: "absolute",
              left: "-1.2rem",
              top: "0.2rem",
              width: "0.7rem",
              height: "0.7rem",
              background: "#60a5fa",
              borderRadius: "999px"
            }}
          />
          <div>
            <StatusBadge status={entry.status} />
            <div style={{ fontSize: "0.8rem", color: "#4b5563" }}>
              {new Date(entry.changedAt).toLocaleString()} / {entry.changedBy}
            </div>
            {entry.note && (
              <div
                style={{
                  background: "#fef3c7",
                  padding: "0.35rem 0.5rem",
                  borderRadius: "0.25rem",
                  fontSize: "0.85rem",
                  marginTop: "0.3rem"
                }}
              >
                {entry.note}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
