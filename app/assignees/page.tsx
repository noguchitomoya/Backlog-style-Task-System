import AssigneeManager from "@/components/assignees/assignee-manager";
import { prisma } from "@/lib/prisma";

export default async function AssigneesPage() {
  const assignees = await prisma.assignee.findMany({
    orderBy: { id: "asc" }
  });

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <h1>担当者マスタ管理</h1>
      <AssigneeManager
        initialAssignees={assignees.map((a) => ({
          id: a.id,
          displayName: a.displayName,
          isActive: a.isActive
        }))}
      />
    </div>
  );
}
