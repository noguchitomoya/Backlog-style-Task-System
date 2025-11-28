import TaskListClient from "@/components/tasks/task-list-client";
import { prisma } from "@/lib/prisma";
import { toTaskSummary } from "@/lib/transformers";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [tasks, assignees] = await Promise.all([
    prisma.task.findMany({
      include: { assignee: true },
      orderBy: [{ dueDate: "asc" }, { id: "asc" }]
    }),
    prisma.assignee.findMany({
      where: { isActive: true },
      orderBy: { displayName: "asc" }
    })
  ]);

  return (
    <TaskListClient
      initialTasks={tasks.map(toTaskSummary)}
      assignees={assignees.map((a) => ({
        id: a.id,
        displayName: a.displayName,
        isActive: a.isActive
      }))}
    />
  );
}
