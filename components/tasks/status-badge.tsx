type Props = {
  status: string;
};

const STATUS_COLOR: Record<string, string> = {
  未対応: "#d1d5db",
  処理中: "#60a5fa",
  処理済み: "#fbbf24",
  完了: "#34d399"
};

export default function StatusBadge({ status }: Props) {
  const color = STATUS_COLOR[status] ?? "#d1d5db";
  return (
    <span
      style={{
        display: "inline-block",
        padding: "0.1rem 0.5rem",
        borderRadius: "999px",
        background: color,
        color: "#111",
        fontSize: "0.8rem"
      }}
    >
      {status}
    </span>
  );
}
