"use client";

import { SignIn, useAuth } from "@clerk/nextjs";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { apiRequest } from "@/lib/api";

interface DeviceLinkResponse {
  code: string;
  authenticated: boolean;
}

export default function UnityLoginPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <UnityLoginContent />
    </Suspense>
  );
}

function UnityLoginContent() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code")?.trim() ?? "";

  const { isLoaded, isSignedIn, getToken } = useAuth();
  const startedForCode = useRef<string | null>(null);

  const linkMutation = useMutation({
    mutationKey: ["unity-device-link", code],
    mutationFn: async (deviceCode: string) => {
      const token = await getToken();

      if (!token) {
        throw new Error("Authentication token unavailable.");
      }

      // If your NestJS PUT /auth/device/:code expects the Clerk JWT or a
      // backend-exchanged game token, swap `token` here accordingly.
      return apiRequest<DeviceLinkResponse>(`/auth/device/${encodeURIComponent(deviceCode)}`, {
        method: "PUT",
        data: { token },
        token,
      });
    },
    onError: () => {
      startedForCode.current = null;
    },
  });

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !code) return;
    if (startedForCode.current === code) return;

    startedForCode.current = code;
    linkMutation.mutate(code);
  }, [isLoaded, isSignedIn, code, linkMutation]);

  if (!code) {
    return (
      <main className="mx-auto max-w-md space-y-3 p-6 text-center">
        <h1 className="text-xl font-bold">Missing device code</h1>
        <p className="text-sm text-muted-foreground">
          Start login from Unity so this page receives a valid <code>code</code>.
        </p>
      </main>
    );
  }

  if (!isLoaded) {
    return <div className="p-6">Checking session...</div>;
  }

  const returnUrl = `/auth/unity-login?code=${encodeURIComponent(code)}`;

  if (!isSignedIn) {
    return (
      <main className="mx-auto flex max-w-md flex-col items-center space-y-4 p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Connect Unity</h1>
          <p className="text-sm text-muted-foreground">
            Device code: <span className="font-mono">{code}</span>
          </p>
        </div>
        <SignIn forceRedirectUrl={returnUrl} signUpForceRedirectUrl={returnUrl} />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md space-y-4 p-6 text-center">
      {linkMutation.isPending || linkMutation.isIdle ? (
        <p className="text-sm text-muted-foreground">Linking device...</p>
      ) : null}

      {linkMutation.isSuccess ? (
        <>
          <h1 className="text-xl font-bold">Device linked</h1>
          <p className="text-sm text-muted-foreground">
            You can close this tab and return to Unity.
          </p>
        </>
      ) : null}

      {linkMutation.isError ? (
        <>
          <h1 className="text-xl font-bold">Linking failed</h1>
          <p className="text-sm text-red-500">
            {linkMutation.error instanceof Error
              ? linkMutation.error.message
              : "Failed to link device."}
          </p>
          <button
            type="button"
            onClick={() => {
              startedForCode.current = null;
              linkMutation.mutate(code);
            }}
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Try again
          </button>
          <div>
            <Link href="/dashboard" className="text-sm underline">
              Go to dashboard
            </Link>
          </div>
        </>
      ) : null}
    </main>
  );
}