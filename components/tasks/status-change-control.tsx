"use client";

import { useState } from "react";
import { labelCandidates, isRevertLabel, StatusLabel } from "@/lib/statusRules";

type Props = {
  taskId: number;
  currentStatus: string;
  operatorName: string;
  onPatched: (payload: { status: string; updatedAt: string }) => void;
};

export default function StatusChangeControl({ taskId, currentStatus, operatorName, onPatched }: Props) {
  const [nextStatus, setNextStatus] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const currentLabel = currentStatus as StatusLabel;
  const candidates = labelCandidates(currentLabel);
  const needNote = nextStatus ? isRevertLabel(currentLabel, nextStatus as StatusLabel) : false;

  const handleSubmit = async () => {
    if (!nextStatus) {
      setError("次の状態を選択してください");
      return;
    }
    if (needNote && !note) {
      setError("戻す理由を入力してください");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/tasks/${taskId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nextStatus,
          changedBy: operatorName,
          note: note || undefined
        })
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.message ?? "更新に失敗しました");
        return;
      }
      const data = await res.json();
      onPatched({ status: data.status, updatedAt: data.updatedAt });
      setNextStatus("");
      setNote("");
    } catch (err) {
      console.error(err);
      setError("通信に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <select
          value={nextStatus}
          onChange={(e) => setNextStatus(e.target.value)}
          style={{ padding: "0.2rem 0.4rem" }}
        >
          <option value="">状態を選択</option>
          {candidates.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <button type="button" onClick={handleSubmit} disabled={loading}>
          更新
        </button>
      </div>
      {needNote && (
        <textarea
          placeholder="戻す理由を入力"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          style={{ minHeight: "50px", padding: "0.25rem" }}
        />
      )}
      {error && <span style={{ color: "#dc2626", fontSize: "0.8rem" }}>{error}</span>}
    </div>
  );
}
