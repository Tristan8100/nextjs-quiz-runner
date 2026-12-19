
import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const { sessionId, userId } = await auth();

    console.log("Game token request:", { sessionId, userId });

    if (!sessionId || !userId) {
      return NextResponse.json(
        { message: "Unauthorized: No active Clerk session" },
        { status: 401 }
      );
    }

    const client = await clerkClient();

    const { jwt } = await client.sessions.getToken(
      sessionId,
      undefined,
      86400
    );

    return NextResponse.json({
      accessToken: jwt,
      expiresInSeconds: 86400,
    });

  } catch (error) {
    console.error("Game token error:", error);

    return NextResponse.json(
      { message: "Failed to generate game token" },
      { status: 500 }
    );
  }
}
