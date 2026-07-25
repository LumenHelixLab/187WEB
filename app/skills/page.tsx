import type { Metadata } from "next";
import { ProductShell } from "@/components/launch/ProductShell";
import { SkillCardsGrid } from "@/components/launch/SkillCardsGrid";

export const metadata: Metadata = {
  title: "Skills — 187WEB full roster",
  description:
    "Every first-class 187WEB skill in one equal-weight index. Filter, search, and open craft, create, motion, access, ship, trust, and lab surfaces.",
};

export default function SkillsIndexPage() {
  return (
    <ProductShell>
      <div className="pt-8">
        <SkillCardsGrid />
      </div>
    </ProductShell>
  );
}
