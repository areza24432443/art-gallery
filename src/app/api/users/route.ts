import { NextResponse } from "next/server";
import { apiFailure } from "@/lib/api-response";

export async function GET() {
  return NextResponse.json(
    apiFailure(
      "FORBIDDEN",
      "User access is disabled"
    ),
    { status: 403 }
  );
}

export async function POST() {
  return NextResponse.json(
    apiFailure(
      "FORBIDDEN",
      "User registration is disabled"
    ),
    { status: 403 }
  );
}