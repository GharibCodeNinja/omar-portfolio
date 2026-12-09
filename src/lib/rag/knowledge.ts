/**
 * The "Ask Omar" knowledge base and search.
 *
 * Chunks come from three places:
 * - src/data/site.ts: the same data the website renders, so the assistant never drifts from the site.
 * - src/data/knowledge.ts: the longer knowledge base (one chunk per section, one per FAQ entry).
 * - src/data/bot-knowledge.ts: extra one-line facts.
 * Search is BM25 over those chunks: small, fast, no vector database or embedding API needed.
 */
import {
  site,
  about,
  skillGroups,
  projects,
  otherProjects,
  experience,
  education,
  certification,
  languages,
} from "@/data/site";
import { botKnowledge } from "@/data/bot-knowledge";
import { knowledge } from "@/data/knowledge";
import { isTodo } from "@/lib/utils";

export interface Chunk {
  id: string;
  title: string;
  text: string;
}
export type Hit = Chunk & { score: number };

const clean = (list: string[]) => list.filter((s) => !isTodo(s));

function buildChunks(): Chunk[] {
  const raw: Chunk[] = [];
  const add = (id: string, title: string, text: string) => raw.push({ id, title, text });

  add(
    "profile",
    "Profile",
    [
      `Profile: ${site.name} (${site.shortName}). ${site.title}. Based in ${site.location}.`,
      site.intro,
      `Open to roles: ${site.roles.join(", ")}.`,
      `Contact: email ${site.email}, GitHub ${site.github}, LinkedIn ${site.linkedin}.`,
    ].join("\n"),
  );

  add("about", "About", `About: ${about.paragraphs.join(" ")}`);
  for (const h of about.highlights) add(`about-${h.title}`, `Strength: ${h.title}`, `Strength - ${h.title}: ${h.text}`);

  for (const g of skillGroups) add(`skills-${g.title}`, `Skills: ${g.title}`, `Skills (${g.title}): ${g.items.join(", ")}.`);

  for (const p of projects) {
    add(
      `project-${p.slug}`,
      `Project: ${p.name}`,
      [
        `Project: ${p.name} - ${p.tagline} (${p.categoryLabel}).`,
        p.overview,
        `Technologies: ${p.tech.join(", ")}.`,
        clean(p.highlights).length ? `Highlights: ${clean(p.highlights).join("; ")}.` : "",
        clean(p.challenges).length ? `Challenges: ${clean(p.challenges).join(" ")}` : "",
        clean(p.learned).length ? `What he learned: ${clean(p.learned).join(" ")}` : "",
        p.github ? `Code: ${p.github}` : p.private ? "Repository is private." : "No public repository.",
        p.demo ? `Live demo: ${p.demo}` : "",
        `Case study: ${site.url}/projects/${p.slug}`,
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }

  for (const o of otherProjects) add(`other-${o.name}`, `Project: ${o.name}`, `Project: ${o.name} (${o.kind}). ${o.text}`);

  for (const e of experience) {
    add(
      `exp-${e.company}`,
      `Experience: ${e.company}`,
      `Experience: ${e.role} at ${e.company}, ${e.location} (${e.period}). ${e.points.join(" ")} Technologies: ${e.tech.join(", ")}.`,
    );
  }

  add("education", "Education", `Education: ${education.degree} at ${education.school} (${education.period}). ${education.text}`);
  add(
    "certification",
    "Certification",
    `Certification: ${certification.name} from ${certification.issuer}, issued ${certification.issued}, valid until ${certification.expires}. ${certification.text}`,
  );
  add("languages", "Languages", `Languages spoken: ${languages.map((l) => `${l.name} (${l.level})`).join(", ")}.`);

  // Long-form knowledge base: one chunk per "##"/"###" section, one per FAQ entry.
  let h2 = "";
  let h3 = "";
  let lines: string[] = [];
  const flush = () => {
    const text = lines.join("\n").trim();
    lines = [];
    if (!text || !h2 || /instructions for the ai/i.test(h2)) return;
    const title = h3 ? `${h2}: ${h3.replace(/^\d+\.\s*/, "")}` : h2;
    if (/frequently asked/i.test(h2)) {
      text.split(/\n\s*\n/).forEach((qa, i) => qa.trim() && add(`kb-faq-${i}`, `FAQ: ${qa.split("\n")[0].replace(/^Q:\s*/, "")}`, qa.trim()));
    } else {
      add(`kb-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, title, `${title}\n${text}`);
    }
  };
  for (const line of knowledge.split("\n")) {
    if (line.startsWith("## ")) {
      flush();
      h2 = line.slice(3).trim();
      h3 = "";
    } else if (line.startsWith("### ")) {
      flush();
      h3 = line.slice(4).trim();
    } else if (!line.startsWith("# ")) lines.push(line);
  }
  flush();

  // Bot-only facts (src/data/bot-knowledge.ts): never shown on the website.
  botKnowledge.forEach((fact, i) => {
    if (fact.trim() && !isTodo(fact)) add(`extra-${i}`, "Additional info", `Additional info: ${fact.trim()}`);
  });

  return raw;
}

/* -------------------------------------------------------------------------- */
/*  BM25 search                                                               */
/* -------------------------------------------------------------------------- */

const STOP = new Set(
  "a an the and or of to in on for with is are was were be been has have had do does did he his him omar what which who whom how why when where can could would about tell me you your it its this that these those at as by from into".split(
    " ",
  ),
);

// Tiny English stemmer: "projects" -> "project", "games" -> "game", "building" -> "build".
function stem(t: string): string {
  if (/^[a-z]+$/.test(t) && t.length > 4) {
    if (t.endsWith("ies")) return t.slice(0, -3) + "y";
    if (t.endsWith("ing")) return t.slice(0, -3);
    if (t.endsWith("es") && !t.endsWith("ses")) return t.slice(0, -2);
    if (t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  }
  return t;
}

export function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .split(/[^\p{L}\p{N}+#.]+/u)
    .map((t) => t.replace(/^\.+|\.+$/g, ""))
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem);
}

const K1 = 1.4;
const B = 0.75;

export const CHUNKS = buildChunks();
const DOCS = CHUNKS.map((chunk) => {
  const tokens = tokenize(`${chunk.title} ${chunk.text}`);
  const tf = new Map<string, number>();
  for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
  return { chunk, tf, len: tokens.length };
});
const AVG_LEN = DOCS.reduce((n, d) => n + d.len, 0) / Math.max(DOCS.length, 1);
const DF = new Map<string, number>();
for (const d of DOCS) for (const t of d.tf.keys()) DF.set(t, (DF.get(t) ?? 0) + 1);

const idf = (t: string) => {
  const n = DF.get(t) ?? 0;
  return Math.log(1 + (DOCS.length - n + 0.5) / (n + 0.5));
};

/** Top-k chunks for a query, best first. */
export function search(query: string, k = 5): Hit[] {
  const terms = [...new Set(tokenize(query))];
  return DOCS.map(({ chunk, tf, len }) => {
    let score = 0;
    for (const t of terms) {
      const f = tf.get(t);
      if (f) score += (idf(t) * f * (K1 + 1)) / (f + K1 * (1 - B + (B * len) / AVG_LEN));
    }
    return { ...chunk, score };
  })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

export const PROFILE = CHUNKS.find((c) => c.id === "profile")!;
