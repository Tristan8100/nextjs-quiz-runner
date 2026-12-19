
"use client";

import { SignIn, useAuth } from "@clerk/nextjs";
import { Suspense, useEffect, useRef } from "react";

function SignInContent() {
  const { isSignedIn, getToken } = useAuth();
  const requested = useRef(false);

  useEffect(() => {
    if (!isSignedIn || requested.current) return;

    requested.current = true;

    async function getGameToken() {
      try {
        const clerkToken = await getToken();

        if (!clerkToken) {
          throw new Error("Clerk token unavailable");
        }

        const response = await fetch("/api/game-token", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${clerkToken}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Token request failed");
        }

        console.log("Access Token:", data.accessToken);
        console.log("Expires In:", data.expiresInSeconds);

      } catch (error) {
        requested.current = false;
        console.error("Game authentication failed:", error);
      }
    }

    getGameToken();
  }, [isSignedIn, getToken]);

  return (
    <div className="flex w-full flex-col items-center">
      <div className="mb-6 w-full text-center">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Sign in
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Welcome back! Please sign in to continue.
        </p>
      </div>

      <div className="w-full flex justify-center">
        <SignIn forceRedirectUrl="/dashboard" />
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <SignInContent />
    </Suspense>
  );
}
