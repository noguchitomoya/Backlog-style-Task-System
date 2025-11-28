import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonResponse, errorResponse } from "@/lib/http";
import { updateTaskSchema } from "@/lib/validation";
import { toTaskDetail } from "@/lib/transformers";
import { toDate } from "@/lib/date";
import { ensureStatusCode, labelToStatus, statusToLabel } from "@/lib/statusRules";

type RouteContext = {
  params: { taskId: string };
};

export async function GET(_: NextRequest, { params }: RouteContext) {
  const taskId = Number(params.taskId);
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { assignee: true, statusHistory: true }
  });

  if (!task) {
    return errorResponse("NOT_FOUND", "タスクが存在しません", 404);
  }
  return jsonResponse(toTaskDetail(task));
}

export async function PUT(req: NextRequest, { params }: RouteContext) {
  const taskId = Number(params.taskId);
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    return errorResponse("NOT_FOUND", "タスクが存在しません", 404);
  }

  const body = await req.json();
  const parsed = updateTaskSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(
      Object.entries(parsed.error.flatten().fieldErrors).map(([field, messages]) => [field, messages?.[0] ?? "invalid"])
    );
    return errorResponse("VALIDATION_ERROR", "入力内容を確認してください", 400, fieldErrors);
  }

  if (statusToLabel(ensureStatusCode(existing.status)) !== parsed.data.status) {
    return errorResponse("INVALID_STATUS_TRANSITION", "状態変更は専用の操作から行ってください", 409);
  }

  const { dueDate, status, ...rest } = parsed.data;

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...rest,
      status: labelToStatus(status),
      dueDate: toDate(dueDate)
    },
    include: { assignee: true, statusHistory: true }
  });

  return jsonResponse(toTaskDetail(updated));
}
