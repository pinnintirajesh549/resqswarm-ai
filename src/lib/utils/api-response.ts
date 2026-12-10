import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function okResponse<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function errorResponse(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { ok: false, error: message, ...(details !== undefined ? { details } : {}) },
    { status }
  );
}

export function handleApiError(err: unknown) {
  if (err instanceof ZodError) {
    return errorResponse("Validation failed", 422, err.issues);
  }
  const message =
    err instanceof Error ? err.message : "Unexpected server error";
  return errorResponse(message, 500);
}
