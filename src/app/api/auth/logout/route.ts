import { NextResponse } from "next/server";

import { deleteSession } from "@/lib/session";

import {
  apiSuccess,
  apiFailure,
} from "@/lib/api-response";

export async function POST() {
  try {
    await deleteSession();

    return NextResponse.json(
      apiSuccess({
        message: "Logged out successfully",
      }),
      { status: 200 }
    );

  } catch {
    console.error("LOGOUT ERROR");

    return NextResponse.json(
      apiFailure(
        "INTERNAL_ERROR",
        "Could not log out"
      ),
      { status: 500 }
    );
  }
}