"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import type { QuizListResponse } from "./types/quiz";

const LIMIT = 10;

export default function MyGamesPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [page, setPage] = useState(1);

  const { data, isPending, isError, error, refetch } =
    useQuery({
      queryKey: ["my-games", page],
      enabled: isLoaded && !!isSignedIn,
      queryFn: async () => {
        const token = await getToken();

        if (!token) {
          throw new Error("Authentication token unavailable.");
        }

        return apiRequest<QuizListResponse>("/quizzes/me", {
          method: "GET",
          params: { page, limit: LIMIT },
          token,
        });
      },
    });

  if (!isLoaded || isPending) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Loading your games...
      </div>
    );
  }

  if (!isSignedIn) {
    return <div className="p-6">Please sign in to view your games.</div>;
  }

  if (isError) {
    return (
      <div className="space-y-4 p-6">
        <p className="text-sm text-red-500">
          {error instanceof Error ? error.message : "Failed to load games."}
        </p>
        <button
          onClick={() => refetch()}
          className="rounded-lg border px-4 py-2 text-sm"
        >
          Try again
        </button>
      </div>
    );
  }

  const games = data?.data ?? [];
  const totalPages = Math.ceil((data?.total ?? 0) / LIMIT);

  return (
    <main className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Games</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your quizzes and games.
          </p>
        </div>

        <Link
          href="/dashboard/my-games/add"
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          + Create game
        </Link>
      </div>

      {games.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <h2 className="font-semibold">No games yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Create your first quiz to get started.
          </p>
          <Link
            href="/dashboard/my-games/add"
            className="mt-5 inline-block rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
          >
            Create your first game
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {games.map((game) => (
            <div
              key={game._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5"
            >
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-semibold">{game.title}</h2>

                {game.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {game.description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span
                    className={`rounded-full px-2.5 py-1 ${
                      game.status === "published"
                        ? "bg-green-500/10 text-green-600"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {game.status}
                  </span>

                  <span>{game.questions.length} questions</span>

                  <span>
                    {game.config?.timeLimit ?? 30}s per question
                  </span>
                </div>
              </div>

              <Link
                href={`/dashboard/my-games/${game._id}`}
                className="shrink-0 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted"
              >
                Manage game
              </Link>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t pt-5">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages} · {data?.total} games
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((previous) => previous - 1)}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((previous) => previous + 1)}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </main>
  );
}