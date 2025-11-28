export function jsonResponse(data: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json" },
    ...init
  });
}

export function errorResponse(
  error: string,
  message: string,
  status: number,
  fieldErrors?: Record<string, string>
) {
  return jsonResponse(
    {
      error,
      message,
      fieldErrors
    },
    { status }
  );
}
