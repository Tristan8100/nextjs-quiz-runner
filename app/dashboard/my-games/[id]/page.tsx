
"use client";

import { Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { QuizEditor } from "../components/quiz-editor";
import { apiRequest } from "@/lib/api";
import type { CreateQuizPayload, Quiz } from "../types/quiz";

export default function EditGamePage() {
  return (
    <Suspense fallback={<div className="p-6">Loading quiz...</div>}>
      <EditGameContent />
    </Suspense>
  );
}

function EditGameContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const router = useRouter();
  const queryClient = useQueryClient();
  const { isLoaded, isSignedIn, getToken } = useAuth();

  // Fetch quiz
  const {
    data: quiz,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["my-game", id],
    enabled: isLoaded && !!isSignedIn && !!id,
    queryFn: async () => {
      const token = await getToken();

      if (!token) {
        throw new Error("Authentication token unavailable.");
      }

      return apiRequest<Quiz>(`/quizzes/me/${id}`, {
        method: "GET",
        token,
      });
    },
  });

  // Update quiz
  const updateMutation = useMutation({
    mutationFn: async (payload: CreateQuizPayload) => {
      const token = await getToken();

      if (!token) {
        throw new Error("Authentication token unavailable.");
      }

      return apiRequest<Quiz>(`/quizzes/${id}`, {
        method: "PATCH",
        data: payload,
        token,
      });
    },

    onSuccess: async (updatedQuiz) => {
      queryClient.setQueryData(["my-game", id], updatedQuiz);

      await queryClient.invalidateQueries({
        queryKey: ["my-games"],
      });

      alert("Quiz updated successfully.");
    },
  });

  // Delete quiz
  const deleteMutation = useMutation({
    mutationFn: async () => {
      const token = await getToken();

      if (!token) {
        throw new Error("Authentication token unavailable.");
      }

      return apiRequest<void>(`/quizzes/${id}`, {
        method: "DELETE",
        token,
      });
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["my-games"],
      });

      queryClient.removeQueries({
        queryKey: ["my-game", id],
      });

      router.push("/dashboard/my-games");
    },
  });

  if (!isLoaded || isPending) {
    return <div className="p-6">Loading quiz...</div>;
  }

  if (!isSignedIn) {
    return <div className="p-6">Please sign in first.</div>;
  }

  if (isError) {
    return (
      <main className="space-y-4 p-6">
        <p className="text-red-500">
          {error instanceof Error
            ? error.message
            : "Failed to load quiz."}
        </p>

        <Link
          href="/dashboard/my-games"
          className="inline-block rounded-lg border px-4 py-2 text-sm"
        >
          Back to my games
        </Link>
      </main>
    );
  }

  if (!quiz) return null;

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <Link
          href="/dashboard/my-games"
          className="text-sm text-muted-foreground hover:underline"
        >
          ← Back to my games
        </Link>

        <h1 className="mt-4 text-2xl font-bold">Edit game</h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Update your quiz information, configuration, and questions.
        </p>
      </div>

      {updateMutation.isError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-500">
          {updateMutation.error instanceof Error
            ? updateMutation.error.message
            : "Failed to update quiz."}
        </div>
      )}

      {deleteMutation.isError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-500">
          {deleteMutation.error instanceof Error
            ? deleteMutation.error.message
            : "Failed to delete quiz."}
        </div>
      )}

      <QuizEditor
        initialData={quiz}
        onSubmit={(payload) => updateMutation.mutate(payload)}
        isSaving={updateMutation.isPending}
        onDelete={() => {
          const confirmed = window.confirm(
            `Are you sure you want to delete "${quiz.title}"? This cannot be undone.`,
          );

          if (confirmed) {
            deleteMutation.mutate();
          }
        }}
        isDeleting={deleteMutation.isPending}
      />
    </main>
  );
}
