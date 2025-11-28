import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonResponse, errorResponse } from "@/lib/http";
import { createTaskSchema } from "@/lib/validation";
import { toTaskSummary, toTaskDetail } from "@/lib/transformers";
import { toDate } from "@/lib/date";
import { isStatusLabel, labelToStatus } from "@/lib/statusRules";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const assigneeId = searchParams.get("assigneeId");
  const status = searchParams.get("status");
  const dueDateFrom = searchParams.get("dueDateFrom");
  const dueDateTo = searchParams.get("dueDateTo");

  const where: any = {};
  if (assigneeId) {
    where.assigneeId = Number(assigneeId);
  }
  if (status) {
    if (!isStatusLabel(status)) {
      return errorResponse("VALIDATION_ERROR", "不正な状態が指定されました", 400);
    }
    where.status = labelToStatus(status);
  }
  if (dueDateFrom || dueDateTo) {
    where.dueDate = {};
    if (dueDateFrom) where.dueDate.gte = toDate(dueDateFrom);
    if (dueDateTo) where.dueDate.lte = toDate(dueDateTo);
  }

  const tasks = await prisma.task.findMany({
    where,
    include: { assignee: true },
    orderBy: [{ dueDate: "asc" }, { id: "asc" }]
  });

  return jsonResponse(tasks.map(toTaskSummary));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(
      Object.entries(parsed.error.flatten().fieldErrors).map(([field, messages]) => [field, messages?.[0] ?? "invalid"])
    );
    return errorResponse("VALIDATION_ERROR", "入力内容を確認してください", 400, fieldErrors);
  }

  const { dueDate, status, ...rest } = parsed.data;
  const statusCode = labelToStatus(status);
  try {
    const created = await prisma.$transaction(async (tx) => {
      const task = await tx.task.create({
        data: {
          ...rest,
          status: statusCode,
          dueDate: toDate(dueDate)
        },
        include: { assignee: true }
      });
      await tx.taskStatusHistory.create({
        data: {
          taskId: task.id,
          status: task.status,
          changedBy: rest.createdBy
        }
      });
      const full = await tx.task.findUniqueOrThrow({
        where: { id: task.id },
        include: { assignee: true, statusHistory: true }
      });
      return full;
    });
    return jsonResponse(toTaskDetail(created), { status: 201 });
  } catch (error) {
    console.error(error);
    return errorResponse("INTERNAL_SERVER_ERROR", "登録に失敗しました", 500);
  }
}
