"use client";

import { AssigneeDTO } from "@/lib/types";
import { STATUS_LABEL_LIST } from "@/lib/statusRules";

export type TaskFilterValues = {
  assigneeId: string;
  status: string;
  dueDateFrom: string;
  dueDateTo: string;
};

type Props = {
  assignees: AssigneeDTO[];
  value: TaskFilterValues;
  pending: boolean;
  onChange: (next: TaskFilterValues) => void;
};

export default function TaskFilters({ assignees, value, onChange, pending }: Props) {
  const updateField = (field: keyof TaskFilterValues, newValue: string) => {
    onChange({ ...value, [field]: newValue });
  };

  const reset = () => {
    onChange({ assigneeId: "", status: "", dueDateFrom: "", dueDateTo: "" });
  };

  return (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end" }}>
      <label>
        担当者
        <select
          value={value.assigneeId}
          onChange={(e) => updateField("assigneeId", e.target.value)}
          style={{ display: "block", minWidth: "150px", padding: "0.25rem" }}
        >
          <option value="">すべて</option>
          {assignees.map((assignee) => (
            <option key={assignee.id} value={assignee.id}>
              {assignee.displayName}
            </option>
          ))}
        </select>
      </label>
      <label>
        状態
        <select
          value={value.status}
          onChange={(e) => updateField("status", e.target.value)}
          style={{ display: "block", minWidth: "120px", padding: "0.25rem" }}
        >
          <option value="">すべて</option>
          {STATUS_LABEL_LIST.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
      <label>
        期限（From）
        <input
          type="date"
          value={value.dueDateFrom}
          onChange={(e) => updateField("dueDateFrom", e.target.value)}
          style={{ display: "block", padding: "0.25rem" }}
        />
      </label>
      <label>
        期限（To）
        <input
          type="date"
          value={value.dueDateTo}
          onChange={(e) => updateField("dueDateTo", e.target.value)}
          style={{ display: "block", padding: "0.25rem" }}
        />
      </label>
      <button type="button" onClick={reset} disabled={pending} style={{ padding: "0.4rem 0.8rem" }}>
        クリア
      </button>
    </div>
  );
}
