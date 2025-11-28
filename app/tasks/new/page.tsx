import TaskForm from "@/components/tasks/task-form";
import { prisma } from "@/lib/prisma";

export default async function NewTaskPage() {
  const assignees = await prisma.assignee.findMany({
    where: { isActive: true },
    orderBy: { displayName: "asc" }
  });

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <h1>タスク新規登録</h1>
      <TaskForm
        mode="create"
        assignees={assignees.map((a) => ({ id: a.id, displayName: a.displayName, isActive: a.isActive }))}
      />
    </div>
  );
}
