import { notFound } from "next/navigation";
import TaskForm from "@/components/tasks/task-form";
import StatusHistoryTimeline from "@/components/tasks/status-history-timeline";
import StatusBadge from "@/components/tasks/status-badge";
import { prisma } from "@/lib/prisma";
import { toTaskDetail } from "@/lib/transformers";

type PageProps = {
  params: { taskId: string };
};

export default async function TaskDetailPage({ params }: PageProps) {
  const taskId = Number(params.taskId);
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { assignee: true, statusHistory: true }
  });
  if (!task) {
    notFound();
  }
  const assignees = await prisma.assignee.findMany({
    orderBy: { displayName: "asc" }
  });

  const dto = toTaskDetail(task);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "2rem" }}>
      <section style={{ background: "#fff", padding: "1.5rem", borderRadius: "0.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
        <h1 style={{ marginTop: 0 }}>{dto.title}</h1>
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem", fontSize: "0.9rem", color: "#4b5563" }}>
          <span>担当：{dto.assignee.displayName}</span>
          <span>期限：{dto.dueDate}</span>
          <StatusBadge status={dto.status} />
        </div>
        <p style={{ whiteSpace: "pre-wrap", minHeight: "80px" }}>{dto.detail || "（詳細なし）"}</p>
        <div style={{ marginTop: "1.5rem" }}>
          <h2>編集</h2>
          <TaskForm
            mode="edit"
            task={dto}
            assignees={assignees.map((a) => ({ id: a.id, displayName: a.displayName, isActive: a.isActive }))}
          />
        </div>
      </section>
      <section style={{ background: "#fff", padding: "1.5rem", borderRadius: "0.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
        <h2>状態履歴</h2>
        <StatusHistoryTimeline entries={dto.statusHistory} />
      </section>
    </div>
  );
}
