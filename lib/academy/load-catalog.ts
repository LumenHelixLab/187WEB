import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  CatalogSchema,
  CourseSchema,
  type AcademyCatalog,
  type AcademyDomainId,
  type Course,
  type DomainMeta,
  type DomainPack,
} from "./types";

const ROOT = join(process.cwd(), "content", "academy");

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf8"));
}

/** Load the academy catalog (domain index). Throws if missing/invalid. */
export function loadAcademyCatalog(): AcademyCatalog {
  const raw = readJson(join(ROOT, "catalog.json"));
  return CatalogSchema.parse(raw);
}

/** Safe catalog load for pages — empty catalog on failure. */
export function loadAcademyCatalogSafe(): AcademyCatalog {
  try {
    return loadAcademyCatalog();
  } catch {
    return { version: "0.0.0", title: "187WEB Academy", domains: [] };
  }
}

export function loadCourse(domainId: AcademyDomainId | string, courseId: string): Course | null {
  try {
    const path = join(ROOT, "domains", domainId, "courses", `${courseId}.json`);
    const raw = readJson(path);
    return CourseSchema.parse(raw);
  } catch {
    return null;
  }
}

export function loadDomainPack(domain: DomainMeta): DomainPack {
  const courses: Course[] = [];
  for (const courseId of domain.courseIds) {
    const course = loadCourse(domain.id, courseId);
    if (course) courses.push(course);
  }
  return { domain, courses };
}

/** Full packs for every catalog domain (shell domains may have zero courses). */
export function loadAllDomainPacks(): DomainPack[] {
  const catalog = loadAcademyCatalogSafe();
  return catalog.domains.map((d) => loadDomainPack(d));
}
