import { z } from "zod";

export const AcademyDomainIdSchema = z.enum([
  "design",
  "development",
  "security",
  "deployment",
  "marketing",
  "agentic-web",
]);
export type AcademyDomainId = z.infer<typeof AcademyDomainIdSchema>;

export const DomainMetaSchema = z.object({
  id: AcademyDomainIdSchema,
  name: z.string(),
  tagline: z.string(),
  status: z.enum(["pilot", "shell", "full"]).default("shell"),
  personaAffinity: z.array(z.string()).default([]),
  skills: z.array(z.string()).default([]),
  outcomes: z.array(z.string()).default([]),
  safetyNote: z.string().optional(),
  courseIds: z.array(z.string()).default([]),
});
export type DomainMeta = z.infer<typeof DomainMetaSchema>;

export const CatalogSchema = z.object({
  version: z.string(),
  title: z.string(),
  domains: z.array(DomainMetaSchema),
});
export type AcademyCatalog = z.infer<typeof CatalogSchema>;

export const LessonRefSchema = z.object({
  id: z.string(),
  title: z.string(),
  minutes: z.number().int().positive().optional(),
  body: z.string(), // markdown
});
export type LessonRef = z.infer<typeof LessonRefSchema>;

export const QuizOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
});
export type QuizOption = z.infer<typeof QuizOptionSchema>;

export const QuizItemSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  options: z.array(QuizOptionSchema).min(2),
  correctOptionId: z.string(),
  explanation: z.string(),
});
export type QuizItem = z.infer<typeof QuizItemSchema>;

export const AssessmentSchema = z.object({
  id: z.string(),
  title: z.string(),
  purpose: z.string(),
  stakes: z.enum(["low", "medium", "high"]).default("low"),
  biasNote: z.string().optional(),
  dataUse: z.string().optional(),
  items: z.array(QuizItemSchema).min(1),
});
export type Assessment = z.infer<typeof AssessmentSchema>;

export const CourseSchema = z.object({
  id: z.string(),
  domainId: AcademyDomainIdSchema,
  title: z.string(),
  level: z.string(),
  summary: z.string(),
  lessons: z.array(LessonRefSchema).min(1),
  assessment: AssessmentSchema.optional(),
});
export type Course = z.infer<typeof CourseSchema>;

export const DomainPackSchema = z.object({
  domain: DomainMetaSchema,
  courses: z.array(CourseSchema),
});
export type DomainPack = z.infer<typeof DomainPackSchema>;

export type AcademyRunOutcome = "success" | "failure" | "blocked";

export type AcademyRunEvent = {
  domainId: string;
  courseId: string;
  lessonId?: string;
  assessmentId?: string;
  outcome: AcademyRunOutcome;
  score?: number;
  total?: number;
  mode: "human" | "agent";
};
