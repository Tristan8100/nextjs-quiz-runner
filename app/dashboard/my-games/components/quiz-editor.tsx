"use client";

import { useEffect, useState, type FormEvent } from "react";
import type {
  Quiz,
  QuizConfig,
  QuizQuestion,
  QuizStatus
} from "../types/quiz";

interface QuizEditorProps {
  initialData?: Quiz;
  onSubmit: (data: {
    title: string;
    description?: string;
    status: QuizStatus;
    config: QuizConfig;
    questions: QuizQuestion[];
  }) => void;
  isSaving: boolean;
  onDelete?: () => void;
  isDeleting?: boolean;
}

const defaultConfig: QuizConfig = {
  timeLimit: 30,
  difficulty: "medium",
  shuffleQuestions: false,
  shuffleChoices: false,
};

const createQuestion = (): QuizQuestion => ({
  question: "",
  choices: [
    { choice: "", correct: true },
    { choice: "", correct: false },
  ],
});

export function QuizEditor({
  initialData,
  onSubmit,
  isSaving,
  onDelete,
  isDeleting,
}: QuizEditorProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<QuizStatus>("draft");
  const [config, setConfig] = useState<QuizConfig>(defaultConfig);
  const [questions, setQuestions] = useState<QuizQuestion[]>([
    createQuestion(),
  ]);

  useEffect(() => {
    if (!initialData) return;

    setTitle(initialData.title);
    setDescription(initialData.description ?? "");
    setStatus(initialData.status);
    setConfig(initialData.config ?? defaultConfig);
    setQuestions(
      initialData.questions.map((question) => ({
        ...question,
        choices: question.choices.map((choice) => ({ ...choice })),
      })),
    );
  }, [initialData]);

  function updateQuestion(
    questionIndex: number,
    updates: Partial<QuizQuestion>,
  ) {
    setQuestions((previous) =>
      previous.map((question, index) =>
        index === questionIndex
          ? { ...question, ...updates }
          : question,
      ),
    );
  }

  function updateChoice(
    questionIndex: number,
    choiceIndex: number,
    choiceText: string,
  ) {
    setQuestions((previous) =>
      previous.map((question, qIndex) =>
        qIndex === questionIndex
          ? {
              ...question,
              choices: question.choices.map((choice, cIndex) =>
                cIndex === choiceIndex
                  ? { ...choice, choice: choiceText }
                  : choice,
              ),
            }
          : question,
      ),
    );
  }

  function setCorrectChoice(
    questionIndex: number,
    choiceIndex: number,
  ) {
    setQuestions((previous) =>
      previous.map((question, qIndex) =>
        qIndex === questionIndex
          ? {
              ...question,
              choices: question.choices.map((choice, cIndex) => ({
                ...choice,
                correct: cIndex === choiceIndex,
              })),
            }
          : question,
      ),
    );
  }

  function addQuestion() {
    setQuestions((previous) => [...previous, createQuestion()]);
  }

  function removeQuestion(questionIndex: number) {
    setQuestions((previous) =>
      previous.filter((_, index) => index !== questionIndex),
    );
  }

  function addChoice(questionIndex: number) {
    setQuestions((previous) =>
      previous.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              choices: [
                ...question.choices,
                { choice: "", correct: false },
              ],
            }
          : question,
      ),
    );
  }

  function removeChoice(questionIndex: number, choiceIndex: number) {
    setQuestions((previous) =>
      previous.map((question, index) => {
        if (index !== questionIndex) return question;

        const removedWasCorrect = question.choices[choiceIndex].correct;
        const choices = question.choices.filter(
          (_, i) => i !== choiceIndex,
        );

        if (removedWasCorrect && choices.length > 0) {
          choices[0] = { ...choices[0], correct: true };
        }

        return { ...question, choices };
      }),
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      alert("Please enter a quiz title.");
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];

      if (!question.question.trim()) {
        alert(`Question ${i + 1} cannot be empty.`);
        return;
      }

      if (question.choices.length < 2) {
        alert(`Question ${i + 1} needs at least two choices.`);
        return;
      }

      if (question.choices.some((choice) => !choice.choice.trim())) {
        alert(`All choices in question ${i + 1} must have text.`);
        return;
      }

      if (question.choices.filter((choice) => choice.correct).length !== 1) {
        alert(`Question ${i + 1} must have exactly one correct answer.`);
        return;
      }
    }

    onSubmit({
    title: title.trim(),
    description: description.trim(),
    status,
    config: {
        timeLimit: config.timeLimit,
        difficulty: config.difficulty,
        shuffleQuestions: config.shuffleQuestions,
        shuffleChoices: config.shuffleChoices,
    },
    questions: questions.map((question) => ({
        ...(question._id ? { _id: question._id } : {}),
        question: question.question.trim(),
        choices: question.choices.map((choice) => ({
        ...(choice._id ? { _id: choice._id } : {}),
        choice: choice.choice.trim(),
        correct: choice.correct,
        })),
    })),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic information */}
      <section className="space-y-4 rounded-xl border p-6">
        <div>
          <h2 className="text-lg font-semibold">Basic information</h2>
          <p className="text-sm text-muted-foreground">
            Give your quiz a title and description.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium">
            Quiz title
          </label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            required
            placeholder="Enter quiz title"
            className="w-full rounded-lg border bg-background px-3 py-2 outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={5000}
            rows={3}
            placeholder="Describe your quiz..."
            className="w-full resize-y rounded-lg border bg-background px-3 py-2 outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="status" className="text-sm font-medium">
            Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as QuizStatus)}
            className="w-full rounded-lg border bg-background px-3 py-2"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
      </section>

      {/* Configuration */}
      <section className="space-y-4 rounded-xl border p-6">
        <div>
          <h2 className="text-lg font-semibold">Quiz configuration</h2>
          <p className="text-sm text-muted-foreground">
            Configure how your quiz behaves.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="timeLimit">
              Time limit (seconds)
            </label>
            <input
              id="timeLimit"
              type="number"
              min={15}
              max={3600}
              required
              value={config.timeLimit}
              onChange={(e) =>
                setConfig((previous) => ({
                  ...previous,
                  timeLimit: Number(e.target.value),
                }))
              }
              className="w-full rounded-lg border bg-background px-3 py-2"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="difficulty">
              Difficulty
            </label>
            <select
              id="difficulty"
              value={config.difficulty}
              onChange={(e) =>
                setConfig((previous) => ({
                  ...previous,
                  difficulty: e.target.value,
                }))
              }
              className="w-full rounded-lg border bg-background px-3 py-2"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={config.shuffleQuestions}
              onChange={(e) =>
                setConfig((previous) => ({
                  ...previous,
                  shuffleQuestions: e.target.checked,
                }))
              }
              className="size-4"
            />
            Shuffle questions
          </label>

          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={config.shuffleChoices}
              onChange={(e) =>
                setConfig((previous) => ({
                  ...previous,
                  shuffleChoices: e.target.checked,
                }))
              }
              className="size-4"
            />
            Shuffle choices
          </label>
        </div>
      </section>

      {/* Questions */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Questions</h2>
            <p className="text-sm text-muted-foreground">
              Add questions and select their correct answers.
            </p>
          </div>

          <span className="text-sm text-muted-foreground">
            {questions.length} questions
          </span>
        </div>

        {questions.map((question, questionIndex) => (
          <div
            key={question._id ?? `question-${questionIndex}`}
            className="space-y-5 rounded-xl border p-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">
                Question {questionIndex + 1}
              </h3>

              <button
                type="button"
                disabled={questions.length === 1}
                onClick={() => removeQuestion(questionIndex)}
                className="text-sm text-red-500 disabled:opacity-30"
              >
                Remove question
              </button>
            </div>

            <textarea
              value={question.question}
              onChange={(e) =>
                updateQuestion(questionIndex, {
                  question: e.target.value,
                })
              }
              maxLength={1000}
              required
              rows={2}
              placeholder="Enter your question..."
              className="w-full resize-y rounded-lg border bg-background px-3 py-2"
            />

            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium">Answer choices</p>
                <p className="text-xs text-muted-foreground">
                  Select the radio button beside the correct answer.
                </p>
              </div>

              {question.choices.map((choice, choiceIndex) => (
                <div
                  key={choice._id ?? `choice-${questionIndex}-${choiceIndex}`}
                  className="flex items-center gap-3"
                >
                  <input
                    type="radio"
                    name={`correct-${questionIndex}`}
                    checked={choice.correct}
                    onChange={() =>
                      setCorrectChoice(questionIndex, choiceIndex)
                    }
                    aria-label={`Mark choice ${choiceIndex + 1} as correct`}
                    className="size-4 shrink-0"
                  />

                  <input
                    value={choice.choice}
                    onChange={(e) =>
                      updateChoice(
                        questionIndex,
                        choiceIndex,
                        e.target.value,
                      )
                    }
                    maxLength={500}
                    required
                    placeholder={`Choice ${choiceIndex + 1}`}
                    className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-2"
                  />

                  <button
                    type="button"
                    disabled={question.choices.length <= 2}
                    onClick={() =>
                      removeChoice(questionIndex, choiceIndex)
                    }
                    className="text-sm text-red-500 disabled:opacity-30"
                  >
                    Remove
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => addChoice(questionIndex)}
                className="text-sm font-medium text-primary hover:underline"
              >
                + Add choice
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addQuestion}
          className="w-full rounded-xl border border-dashed py-4 text-sm font-medium hover:bg-muted"
        >
          + Add question
        </button>
      </section>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-6">
        <div>
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              disabled={isDeleting || isSaving}
              className="rounded-lg border border-red-500 px-4 py-2 text-sm text-red-500 hover:bg-red-500/10 disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete quiz"}
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={isSaving || isDeleting}
          className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          {isSaving ? "Saving..." : initialData ? "Save changes" : "Create quiz"}
        </button>
      </div>
    </form>
  );
}