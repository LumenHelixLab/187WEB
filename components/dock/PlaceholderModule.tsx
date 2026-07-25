"use client";

import Link from "next/link";

type PlaceholderModuleProps = {
  title: string;
  body: string;
  links?: { href: string; label: string }[];
};

export function PlaceholderModule({ title, body, links }: PlaceholderModuleProps) {
  return (
    <section className="rounded-lg border border-dashed border-[#4a4a4a] bg-[#1a1a1a] p-6">
      <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-[#39ff14]">{title}</h2>
      <p className="mt-3 max-w-xl font-mono text-xs leading-relaxed text-[#8a8a8a]">{body}</p>
      {links && links.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-3">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="font-mono text-[11px] uppercase tracking-wider text-[#39ff14] underline-offset-2 hover:underline"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
