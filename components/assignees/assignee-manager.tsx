"use client";

import { useState, type CSSProperties } from "react";
import { AssigneeDTO } from "@/lib/types";

type Props = {
  initialAssignees: AssigneeDTO[];
};

export default function AssigneeManager({ initialAssignees }: Props) {
  const [assignees, setAssignees] = useState(initialAssignees);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!name) {
      setError("表示名を入力してください");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/assignees/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: name })
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.message ?? "追加に失敗しました");
        return;
      }
      const created = await res.json();
      setAssignees((prev) => [...prev, created]);
      setName("");
    } catch (err) {
      console.error(err);
      setError("通信に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (assignee: AssigneeDTO) => {
    try {
      const res = await fetch(`/assignees/${assignee.id}/api`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !assignee.isActive })
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.message ?? "更新に失敗しました");
        return;
      }
      const updated = await res.json();
      setAssignees((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    } catch (err) {
      console.error(err);
      setError("通信に失敗しました");
    }
  };

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <input
          placeholder="表示名"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ flex: "1", padding: "0.4rem" }}
        />
        <button type="button" onClick={handleAdd} disabled={loading}>
          追加
        </button>
      </div>
      {error && <div style={{ color: "#dc2626" }}>{error}</div>}
      <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff" }}>
        <thead>
          <tr style={{ background: "#e5e7eb" }}>
            <th style={thStyle}>ID</th>
            <th style={thStyle}>表示名</th>
            <th style={thStyle}>状態</th>
            <th style={thStyle}>操作</th>
          </tr>
        </thead>
        <tbody>
          {assignees.map((assignee) => (
            <tr key={assignee.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
              <td style={tdStyle}>{assignee.id}</td>
              <td style={tdStyle}>{assignee.displayName}</td>
              <td style={tdStyle}>{assignee.isActive ? "有効" : "無効"}</td>
              <td style={tdStyle}>
                <button type="button" onClick={() => toggleActive(assignee)}>
                  {assignee.isActive ? "無効化" : "有効化"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const thStyle: CSSProperties = {
  padding: "0.5rem",
  textAlign: "left",
  fontSize: "0.9rem"
};

const tdStyle: CSSProperties = {
  padding: "0.75rem",
  fontSize: "0.9rem"
};
