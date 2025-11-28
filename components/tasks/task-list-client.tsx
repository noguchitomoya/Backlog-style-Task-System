"use client";

import { useState, useTransition } from "react";
import { AssigneeDTO, TaskSummaryDTO } from "@/lib/types";
import TaskFilters, { TaskFilterValues } from "./task-filters";
import TaskTable from "./task-table";

type Props = {
  initialTasks: TaskSummaryDTO[];
  assignees: AssigneeDTO[];
};

export default function TaskListClient({ initialTasks, assignees }: Props) {
  const [tasks, setTasks] = useState(initialTasks);
  const [filters, setFilters] = useState<TaskFilterValues>({
    assigneeId: "",
    status: "",
    dueDateFrom: "",
    dueDateTo: ""
  });
  const [operatorName, setOperatorName] = useState("web-user");
  const [isPending, startTransition] = useTransition();

  const reload = (nextFilters: TaskFilterValues) => {
    setFilters(nextFilters);
    startTransition(async () => {
      const params = new URLSearchParams();
      if (nextFilters.assigneeId) params.set("assigneeId", nextFilters.assigneeId);
      if (nextFilters.status) params.set("status", nextFilters.status);
      if (nextFilters.dueDateFrom) params.set("dueDateFrom", nextFilters.dueDateFrom);
      if (nextFilters.dueDateTo) params.set("dueDateTo", nextFilters.dueDateTo);
      const qs = params.toString();
      const url = qs ? `/tasks/api?${qs}` : "/tasks/api";
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as TaskSummaryDTO[];
      setTasks(data);
    });
  };

  const handleStatusPatched = (taskId: number, payload: { status: string; updatedAt: string }) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, status: payload.status as any, updatedAt: payload.updatedAt } : task))
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <section style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
        <TaskFilters assignees={assignees} value={filters} onChange={reload} pending={isPending} />
        <label style={{ fontSize: "0.9rem" }}>
          操作ユーザー
          <input
            value={operatorName}
            onChange={(e) => setOperatorName(e.target.value)}
            style={{ marginLeft: "0.5rem", padding: "0.25rem 0.5rem" }}
          />
        </label>
      </section>
      <TaskTable tasks={tasks} operatorName={operatorName} onStatusPatched={handleStatusPatched} />
    </div>
  );
}
