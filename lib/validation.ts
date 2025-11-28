import { z } from "zod";
export const dateStringSchema = z
  .string({
    required_error: "期限は必須です"
  })
  .regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD 形式で入力してください");

export const taskStatusSchema = z.enum(["未対応", "処理中", "処理済み", "完了"]);

export const taskBaseSchema = z.object({
  title: z.string().min(1, "タイトルは必須です"),
  detail: z.string().optional(),
  assigneeId: z.number().int().positive("担当者は必須です"),
  dueDate: dateStringSchema,
  status: taskStatusSchema
});

export const createTaskSchema = taskBaseSchema.extend({
  createdBy: z.string().min(1, "作成者が不明です")
});

export const updateTaskSchema = taskBaseSchema;

export const changeStatusSchema = z.object({
  nextStatus: taskStatusSchema,
  changedBy: z.string().min(1, "変更者が不明です"),
  note: z.string().optional()
});

export const assigneeCreateSchema = z.object({
  displayName: z.string().min(1, "表示名は必須です")
});

export const assigneeUpdateSchema = z.object({
  isActive: z.boolean()
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ChangeStatusInput = z.infer<typeof changeStatusSchema>;
export type CreateAssigneeInput = z.infer<typeof assigneeCreateSchema>;
export type UpdateAssigneeInput = z.infer<typeof assigneeUpdateSchema>;
