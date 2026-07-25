"use client";

import { useMemo, useState, type ReactNode } from "react";
import type {
  AcademyRunEvent,
  Assessment,
  Course,
  DomainPack,
  LessonRef,
} from "@/lib/academy/types";

type AcademyModuleProps = {
  packs: DomainPack[];
  connected: boolean;
  onAcademyEvent: (event: AcademyRunEvent, message: string) => void;
};

type View =
  | { kind: "catalog" }
  | { kind: "course"; domainId: string; courseId: string }
  | { kind: "lesson"; domainId: string; courseId: string; lessonId: string }
  | { kind: "quiz"; domainId: string; courseId: string };

function findCourse(packs: DomainPack[], domainId: string, courseId: string): Course | null {
  const pack = packs.find((p) => p.domain.id === domainId);
  return pack?.courses.find((c) => c.id === courseId) ?? null;
}

function findLesson(course: Course, lessonId: string): LessonRef | null {
  return course.lessons.find((l) => l.id === lessonId) ?? null;
}

/** Minimal markdown: headings, paragraphs, bold, inline code, lists. */
function SimpleMarkdown({ source }: { source: string }) {
  const blocks = source.trim().split(/\n\n+/);
  return (
    <div className="space-y-3 font-mono text-xs leading-relaxed text-[#cccccc]">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines[0]?.startsWith("## ")) {
          return (
            <h3 key={i} className="text-sm font-bold text-white">
              {lines[0].slice(3)}
            </h3>
          );
        }
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i} className="list-disc space-y-1 pl-5 text-[#8a8a8a]">
              {lines.map((l, j) => (
                <li key={j}>{formatInline(l.slice(2))}</li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\d+\.\s/.test(l))) {
          return (
            <ol key={i} className="list-decimal space-y-1 pl-5 text-[#8a8a8a]">
              {lines.map((l, j) => (
                <li key={j}>{formatInline(l.replace(/^\d+\.\s/, ""))}</li>
              ))}
            </ol>
          );
        }
        return (
          <p key={i} className="text-[#8a8a8a]">
            {lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {formatInline(l)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function formatInline(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="rounded bg-[#2a2a2a] px-1 text-[#39ff14]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function QuizRunner({
  assessment,
  domainId,
  courseId,
  onComplete,
}: {
  assessment: Assessment;
  domainId: string;
  courseId: string;
  onComplete: (score: number, total: number) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const total = assessment.items.length;
  const score = useMemo(() => {
    if (!submitted) return 0;
    return assessment.items.reduce(
      (n, item) => n + (answers[item.id] === item.correctOptionId ? 1 : 0),
      0,
    );
  }, [submitted, answers, assessment.items]);

  const submit = () => {
    setSubmitted(true);
    const s = assessment.items.reduce(
      (n, item) => n + (answers[item.id] === item.correctOptionId ? 1 : 0),
      0,
    );
    onComplete(s, total);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-mono text-sm font-bold text-white">{assessment.title}</h3>
        <p className="mt-1 font-mono text-[11px] text-[#8a8a8a]">{assessment.purpose}</p>
        <p className="mt-2 font-mono text-[10px] text-[#4a4a4a]">
          Stakes: {assessment.stakes}
          {assessment.biasNote ? ` · ${assessment.biasNote}` : ""}
        </p>
        {assessment.dataUse && (
          <p className="mt-1 font-mono text-[10px] text-[#4a4a4a]">{assessment.dataUse}</p>
        )}
      </div>

      {assessment.items.map((item, idx) => (
        <fieldset key={item.id} className="rounded-lg border border-[#2a2a2a] p-4">
          <legend className="px-1 font-mono text-xs font-bold text-white">
            {idx + 1}. {item.prompt}
          </legend>
          <div className="mt-3 space-y-2" role="radiogroup" aria-label={item.prompt}>
            {item.options.map((opt) => {
              const selected = answers[item.id] === opt.id;
              const showResult = submitted;
              const correct = opt.id === item.correctOptionId;
              let cls = "border-[#4a4a4a] text-[#cccccc]";
              if (showResult && correct) cls = "border-[#39ff14] text-[#39ff14]";
              else if (showResult && selected && !correct) cls = "border-[#ff6b6b] text-[#ff6b6b]";
              else if (selected) cls = "border-[#39ff14]/60 text-white";

              return (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-start gap-2 rounded border px-3 py-2 font-mono text-[11px] ${cls} ${submitted ? "cursor-default" : ""}`}
                >
                  <input
                    type="radio"
                    name={item.id}
                    value={opt.id}
                    checked={selected}
                    disabled={submitted}
                    onChange={() => setAnswers((a) => ({ ...a, [item.id]: opt.id }))}
                    className="mt-0.5"
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
          {submitted && (
            <p className="mt-2 font-mono text-[10px] text-[#8a8a8a]">{item.explanation}</p>
          )}
        </fieldset>
      ))}

      {!submitted ? (
        <button
          type="button"
          disabled={Object.keys(answers).length < total}
          onClick={submit}
          className="rounded border border-[#39ff14] bg-[#39ff14]/10 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#39ff14] disabled:opacity-40"
        >
          Submit check
        </button>
      ) : (
        <p className="font-mono text-sm text-white" role="status">
          Score: {score}/{total}{" "}
          <span className="text-[#4a4a4a]">
            ({domainId}/{courseId})
          </span>
        </p>
      )}
    </div>
  );
}

export function AcademyModule({ packs, connected, onAcademyEvent }: AcademyModuleProps) {
  const [view, setView] = useState<View>({ kind: "catalog" });

  const course =
    view.kind === "catalog"
      ? null
      : findCourse(packs, view.domainId, view.courseId);
  const lesson =
    view.kind === "lesson" && course ? findLesson(course, view.lessonId) : null;

  const completeLesson = (domainId: string, courseId: string, lessonId: string) => {
    onAcademyEvent(
      {
        domainId,
        courseId,
        lessonId,
        outcome: "success",
        mode: "human",
      },
      `lesson complete: ${domainId}/${courseId}/${lessonId}`,
    );
  };

  const completeQuiz = (
    domainId: string,
    courseId: string,
    assessmentId: string,
    score: number,
    total: number,
  ) => {
    const pass = score / total >= 0.75;
    onAcademyEvent(
      {
        domainId,
        courseId,
        assessmentId,
        outcome: pass ? "success" : "failure",
        score,
        total,
        mode: "human",
      },
      `quiz ${pass ? "pass" : "fail"}: ${domainId}/${courseId} ${score}/${total}`,
    );
  };

  return (
    <div className="space-y-4">
      {view.kind !== "catalog" && (
        <button
          type="button"
          onClick={() => {
            if (view.kind === "lesson" || view.kind === "quiz") {
              setView({ kind: "course", domainId: view.domainId, courseId: view.courseId });
            } else {
              setView({ kind: "catalog" });
            }
          }}
          className="font-mono text-[11px] text-[#39ff14] hover:underline"
        >
          ← Back
        </button>
      )}

      {view.kind === "catalog" && (
        <>
          <p className="max-w-2xl font-mono text-xs text-[#8a8a8a]">
            Train as a human (lessons + checks) or later install packs onto agent personas. Pilot domain
            is fully walkable; shell domains show the map only.
            {!connected && (
              <span className="mt-1 block text-[#fbbf24]">
                Relay offline — progress still works locally; IRC #academy lines need{" "}
                <code className="text-[#39ff14]">npm run dock:relay</code>.
              </span>
            )}
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {packs.map(({ domain, courses }) => (
              <li
                key={domain.id}
                className="rounded-lg border border-[#4a4a4a] bg-[#1a1a1a] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-bold text-white">{domain.name}</p>
                    <p className="mt-1 font-mono text-[11px] text-[#8a8a8a]">{domain.tagline}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${
                      domain.status === "pilot"
                        ? "border-[#39ff14] text-[#39ff14]"
                        : "border-[#4a4a4a] text-[#4a4a4a]"
                    }`}
                  >
                    {domain.status}
                  </span>
                </div>
                {domain.safetyNote && (
                  <p className="mt-2 font-mono text-[10px] text-[#fbbf24]">{domain.safetyNote}</p>
                )}
                <p className="mt-2 font-mono text-[10px] text-[#4a4a4a]">
                  Personas: {domain.personaAffinity.join(", ") || "—"} · Skills:{" "}
                  {domain.skills.join(", ") || "—"}
                </p>
                {courses.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {courses.map((c) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          onClick={() =>
                            setView({ kind: "course", domainId: domain.id, courseId: c.id })
                          }
                          className="w-full rounded border border-[#2a2a2a] px-3 py-2 text-left font-mono text-[11px] text-[#39ff14] hover:border-[#39ff14]/40"
                        >
                          {c.title}
                          <span className="mt-0.5 block text-[10px] text-[#4a4a4a]">
                            {c.lessons.length} lessons
                            {c.assessment ? " · quiz" : ""} · {c.level}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 font-mono text-[10px] text-[#4a4a4a]">
                    Shell pack — course body coming in a later phase.
                  </p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {view.kind === "course" && course && (
        <section className="rounded-lg border border-[#4a4a4a] bg-[#1a1a1a] p-4 sm:p-6">
          <h2 className="font-mono text-lg font-bold text-white">{course.title}</h2>
          <p className="mt-2 font-mono text-xs text-[#8a8a8a]">{course.summary}</p>
          <ol className="mt-6 space-y-2">
            {course.lessons.map((l, i) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() =>
                    setView({
                      kind: "lesson",
                      domainId: view.domainId,
                      courseId: view.courseId,
                      lessonId: l.id,
                    })
                  }
                  className="flex w-full items-center justify-between rounded border border-[#2a2a2a] px-3 py-2.5 text-left hover:border-[#39ff14]/40"
                >
                  <span className="font-mono text-xs text-white">
                    {i + 1}. {l.title}
                  </span>
                  {l.minutes != null && (
                    <span className="font-mono text-[10px] text-[#4a4a4a]">{l.minutes}m</span>
                  )}
                </button>
              </li>
            ))}
          </ol>
          {course.assessment && (
            <button
              type="button"
              onClick={() =>
                setView({ kind: "quiz", domainId: view.domainId, courseId: view.courseId })
              }
              className="mt-4 rounded border border-[#39ff14] bg-[#39ff14]/10 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#39ff14]"
            >
              Knowledge check
            </button>
          )}
        </section>
      )}

      {view.kind === "lesson" && course && lesson && (
        <section className="rounded-lg border border-[#4a4a4a] bg-[#1a1a1a] p-4 sm:p-6">
          <h2 className="font-mono text-lg font-bold text-white">{lesson.title}</h2>
          <div className="mt-4">
            <SimpleMarkdown source={lesson.body} />
          </div>
          <button
            type="button"
            onClick={() => {
              completeLesson(view.domainId, view.courseId, view.lessonId);
              setView({ kind: "course", domainId: view.domainId, courseId: view.courseId });
            }}
            className="mt-6 rounded border border-[#39ff14] bg-[#39ff14]/10 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#39ff14]"
          >
            Mark complete
          </button>
        </section>
      )}

      {view.kind === "quiz" && course?.assessment && (
        <section className="rounded-lg border border-[#4a4a4a] bg-[#1a1a1a] p-4 sm:p-6">
          <QuizRunner
            assessment={course.assessment}
            domainId={view.domainId}
            courseId={view.courseId}
            onComplete={(score, total) =>
              completeQuiz(
                view.domainId,
                view.courseId,
                course.assessment!.id,
                score,
                total,
              )
            }
          />
        </section>
      )}
    </div>
  );
}
