"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { TaskSummaryDTO } from "@/lib/types";
import StatusBadge from "./status-badge";
import StatusChangeControl from "./status-change-control";

type Props = {
  tasks: TaskSummaryDTO[];
  operatorName: string;
  onStatusPatched: (taskId: number, payload: { status: string; updatedAt: string }) => void;
};

export default function TaskTable({ tasks, operatorName, onStatusPatched }: Props) {
  if (tasks.length === 0) {
    return <p>条件に一致するタスクがありません。</p>;
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff" }}>
        <thead>
          <tr style={{ background: "#e5e7eb" }}>
            <th style={thStyle}>タイトル</th>
            <th style={thStyle}>担当者</th>
            <th style={thStyle}>期限</th>
            <th style={thStyle}>状態</th>
            <th style={thStyle}>操作</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
              <td style={tdStyle}>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <Link href={`/tasks/${task.id}`} style={{ fontWeight: 600 }}>
                    {task.title}
                  </Link>
                  <span style={{ fontSize: "0.8rem", color: "#6b7280" }}>更新: {new Date(task.updatedAt).toLocaleString()}</span>
                </div>
              </td>
              <td style={tdStyle}>{task.assignee.displayName}</td>
              <td style={{ ...tdStyle, color: isOverDue(task.dueDate) ? "#dc2626" : undefined }}>{task.dueDate}</td>
              <td style={tdStyle}>
                <StatusBadge status={task.status} />
              </td>
              <td style={tdStyle}>
                <StatusChangeControl
                  taskId={task.id}
                  currentStatus={task.status}
                  operatorName={operatorName}
                  onPatched={(payload) => onStatusPatched(task.id, payload)}
                />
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
  verticalAlign: "top",
  fontSize: "0.9rem"
};

function isOverDue(dueDate: string) {
  const today = new Date().toISOString().slice(0, 10);
  return dueDate < today;
}
