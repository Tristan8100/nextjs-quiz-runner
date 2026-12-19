"use client";

import { SignIn, useAuth } from "@clerk/nextjs";
import { useMutation } from "@tanstack/react-query";
import { Suspense, useEffect, useRef } from "react";
import { apiRequest } from "@/lib/axios";

interface GameTokenResponse {
  accessToken: string;
  expiresInSeconds: number;
}

function SignInContent() {
  const { isSignedIn, getToken } = useAuth();
  const requested = useRef(false);

  const { mutate: requestGameToken } = useMutation({
    mutationKey: ["game-token"],
    mutationFn: async () => {
      const clerkToken = await getToken();

      if (!clerkToken) {
        throw new Error("Clerk token unavailable");
      }

      return apiRequest<GameTokenResponse>("/api/game-token", {
        method: "POST",
        token: clerkToken,
      });
    },
    onSuccess: (data) => {
      console.log("Access Token:", data.accessToken);
      console.log("Expires In:", data.expiresInSeconds);
    },
    onError: (error) => {
      requested.current = false;
      console.error("Game authentication failed:", error);
    },
  });

  useEffect(() => {
    if (!isSignedIn || requested.current) return;

    requested.current = true;
    requestGameToken();
  }, [isSignedIn, requestGameToken]);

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
