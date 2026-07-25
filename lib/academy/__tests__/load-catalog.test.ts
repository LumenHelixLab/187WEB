import { describe, expect, it } from "vitest";
import { loadAcademyCatalog, loadAllDomainPacks, loadCourse } from "../load-catalog";

describe("academy catalog", () => {
  it("loads catalog with six domains and agentic-web pilot", () => {
    const catalog = loadAcademyCatalog();
    expect(catalog.domains.length).toBe(6);
    const pilot = catalog.domains.find((d) => d.id === "agentic-web");
    expect(pilot?.status).toBe("pilot");
    expect(pilot?.courseIds).toContain("foundations");
  });

  it("loads foundations course with lessons and assessment", () => {
    const course = loadCourse("agentic-web", "foundations");
    expect(course).not.toBeNull();
    expect(course!.lessons.length).toBe(3);
    expect(course!.assessment?.items.length).toBe(4);
    expect(course!.assessment?.stakes).toBe("low");
  });

  it("loads packs for all domains", () => {
    const packs = loadAllDomainPacks();
    expect(packs.length).toBe(6);
    const agentic = packs.find((p) => p.domain.id === "agentic-web");
    expect(agentic?.courses.length).toBe(1);
    const shells = packs.filter((p) => p.domain.status === "shell");
    expect(shells.every((p) => p.courses.length === 0)).toBe(true);
  });
});
