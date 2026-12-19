"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { QuizEditor } from "../components/quiz-editor";
import { apiRequest } from "@/lib/api";
import type { CreateQuizPayload, Quiz } from "../types/quiz";

export default function AddGamePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isLoaded, isSignedIn, getToken } = useAuth();

  const createMutation = useMutation({
    mutationFn: async (payload: CreateQuizPayload) => {
      const token = await getToken();

      if (!token) {
        throw new Error("Authentication token unavailable.");
      }

      return apiRequest<Quiz>("/quizzes", {
        method: "POST",
        data: payload,
        token,
      });
    },

    onSuccess: async (quiz) => {
      await queryClient.invalidateQueries({
        queryKey: ["my-games"],
      });

      router.push(`/dashboard/my-games/${quiz._id}`);
    },
  });

  if (!isLoaded) {
    return <div className="p-6">Loading...</div>;
  }

  if (!isSignedIn) {
    return <div className="p-6">Please sign in first.</div>;
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Create a game</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Set up your quiz, configure its rules, and add questions.
        </p>
      </div>

      {createMutation.isError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-500">
          {createMutation.error instanceof Error
            ? createMutation.error.message
            : "Failed to create quiz."}
        </div>
      )}

      <QuizEditor
        onSubmit={(payload) => createMutation.mutate(payload)}
        isSaving={createMutation.isPending}
      />
    </main>
  );
}