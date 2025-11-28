"use client";

import { useState, type CSSProperties } from "react";
import { AssigneeDTO, TaskDetailDTO } from "@/lib/types";
import { STATUS_LABEL_LIST } from "@/lib/statusRules";
import { useRouter } from "next/navigation";

type Props = {
  assignees: AssigneeDTO[];
  mode: "create" | "edit";
  task?: TaskDetailDTO;
};

export default function TaskForm({ assignees, mode, task }: Props) {
  if (assignees.length === 0) {
    return <p>担当者が存在しません。先に担当者マスタを登録してください。</p>;
  }
  const router = useRouter();
  const [title, setTitle] = useState(task?.title ?? "");
  const [detail, setDetail] = useState(task?.detail ?? "");
  const [assigneeId, setAssigneeId] = useState(task?.assignee.id?.toString() ?? (assignees[0]?.id.toString() ?? ""));
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [status, setStatus] = useState(task?.status ?? "未対応");
  const [createdBy, setCreatedBy] = useState(task?.createdBy ?? "web-user");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        title,
        detail,
        assigneeId: Number(assigneeId),
        dueDate,
        status,
        ...(mode === "create" ? { createdBy } : {})
      };
      const res = await fetch(mode === "create" ? "/tasks/api" : `/tasks/${task?.id}/api`, {
        method: mode === "create" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.message ?? "保存に失敗しました");
        return;
      }
      if (mode === "create") {
        const created = await res.json();
        router.push(`/tasks/${created.id}`);
      } else {
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      setError("通信に失敗しました");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1rem" }}>
      <label>
        タイトル
        <input value={title} onChange={(e) => setTitle(e.target.value)} required style={inputStyle} />
      </label>
      <label>
        詳細
        <textarea value={detail} onChange={(e) => setDetail(e.target.value)} rows={4} style={textareaStyle} />
      </label>
      <label>
        担当者
        <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} required style={inputStyle}>
          {assignees.map((assignee) => (
            <option key={assignee.id} value={assignee.id}>
              {assignee.displayName}
              {!assignee.isActive ? "（無効）" : ""}
            </option>
          ))}
        </select>
      </label>
      <label>
        期限
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required style={inputStyle} />
      </label>
      <label>
        状態
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          required
          style={inputStyle}
          disabled={mode === "edit"}
        >
          {STATUS_LABEL_LIST.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {mode === "edit" && (
          <small style={{ color: "#6b7280" }}>状態変更は一覧にある操作パネルから行ってください。</small>
        )}
      </label>
      {mode === "create" && (
        <label>
          作成者
          <input value={createdBy} onChange={(e) => setCreatedBy(e.target.value)} required style={inputStyle} />
        </label>
      )}
      {error && <div style={{ color: "#dc2626" }}>{error}</div>}
      <button type="submit" disabled={saving} style={{ padding: "0.7rem", fontWeight: 600 }}>
        {mode === "create" ? "作成" : "更新"}
      </button>
    </form>
  );
}

const inputStyle: CSSProperties = {
  display: "block",
  width: "100%",
  marginTop: "0.25rem",
  padding: "0.4rem"
};

const textareaStyle: CSSProperties = {
  ...inputStyle,
  minHeight: "120px"
};
