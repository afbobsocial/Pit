import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import type {
  ChangelogRow,
  DispatchItem,
  PitData,
  PlaybookCategory,
  PlaybookData,
  PlaybookEffect,
  PlaybookSourceLink,
  SnippetItem,
  SnippetPool,
  SnippetsData,
  StudioPrinciple,
} from "./types";

const CONTENT_DIR = path.join(process.cwd(), "content");

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseLinks(markdown: string): PlaybookSourceLink[] {
  const results: PlaybookSourceLink[] = [];
  const regex = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)(?:\s*\(([^)]+)\))?/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(markdown)) !== null) {
    results.push({
      label: match[1].trim(),
      url: match[2].trim(),
      note: match[3]?.trim(),
    });
  }
  return results;
}

function stripMarkdownBold(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1").trim();
}

function splitMarkdownSections(markdown: string): { heading: string; body: string }[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const sections: { heading: string; body: string }[] = [];
  let currentHeading = "";
  let buffer: string[] = [];

  for (const line of lines) {
    const match = line.match(/^##\s+(.+)$/);
    if (match) {
      if (currentHeading || buffer.some((l) => l.trim().length > 0)) {
        sections.push({ heading: currentHeading, body: buffer.join("\n").trim() });
      }
      currentHeading = match[1].trim();
      buffer = [];
    } else {
      buffer.push(line);
    }
  }
  if (currentHeading || buffer.some((l) => l.trim().length > 0)) {
    sections.push({ heading: currentHeading, body: buffer.join("\n").trim() });
  }
  return sections;
}

function splitSubsections(body: string): { heading: string; body: string }[] {
  const lines = body.split("\n");
  const subs: { heading: string; body: string }[] = [];
  let currentHeading = "";
  let buffer: string[] = [];

  for (const line of lines) {
    const match = line.match(/^###\s+(.+)$/);
    if (match) {
      if (currentHeading || buffer.some((l) => l.trim().length > 0)) {
        subs.push({ heading: currentHeading, body: buffer.join("\n").trim() });
      }
      currentHeading = match[1].trim();
      buffer = [];
    } else {
      buffer.push(line);
    }
  }
  if (currentHeading || buffer.some((l) => l.trim().length > 0)) {
    subs.push({ heading: currentHeading, body: buffer.join("\n").trim() });
  }
  return subs;
}

function extractCodeBlocks(body: string): { lang: string; code: string }[] {
  const blocks: { lang: string; code: string }[] = [];
  const regex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(body)) !== null) {
    blocks.push({
      lang: (match[1] || "text").trim().toLowerCase(),
      code: match[2].replace(/\n$/, ""),
    });
  }
  return blocks;
}

function parseField(body: string, label: string): string {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`^\\*\\*${escaped}:\\*\\*\\s*(.+)$`, "m");
  const match = body.match(regex);
  return match ? match[1].trim() : "";
}

function extractFollowUpQuote(text: string): string | undefined {
  const match = text.match(/reply\s+"([^"]+)"/i);
  return match ? match[1].trim() : undefined;
}

function categorizeEffect(num: number): PlaybookCategory {
  if (num >= 1 && num <= 5) return "Page & scroll";
  if (num >= 8 && num <= 10) return "Overlays & feedback";
  if (num >= 14) return "Head tracking";
  return "Micro-interactions";
}

function formatDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function getSnippetsData(): SnippetsData {
  const filePath = path.join(CONTENT_DIR, "snippets.md");
  const raw = fs.readFileSync(filePath, "utf8");
  const sections = splitMarkdownSections(raw);

  const howToSection = sections.find((s) =>
    s.heading.toLowerCase().startsWith("how to work")
  );
  let intro = "";
  const principles: StudioPrinciple[] = [];
  let note = "";

  if (howToSection) {
    const lines = howToSection.body.split("\n");
    const introLines: string[] = [];
    const noteLines: string[] = [];
    let seenList = false;

    for (const line of lines) {
      const listMatch = line.match(/^(\d+)\.\s+\*\*([^*]+)\*\*\s*(.+)$/);
      if (listMatch) {
        seenList = true;
        principles.push({
          number: listMatch[1].padStart(2, "0"),
          title: listMatch[2].replace(/\.$/, "").trim(),
          body: listMatch[3].trim(),
        });
      } else if (!seenList && line.trim()) {
        introLines.push(line.trim());
      } else if (seenList && line.trim()) {
        noteLines.push(line.trim());
      }
    }
    intro = introLines.join(" ");
    note = noteLines.join(" ");
  }

  const pools: SnippetPool[] = [];
  for (const section of sections) {
    const poolMatch = section.heading.match(/^Pool\s+(\d+):\s*(.+)$/i);
    if (!poolMatch) continue;

    const poolNum = Number(poolMatch[1]);
    const poolCode = `P${poolNum}`;
    const poolName = poolMatch[2].trim();
    const poolId = `pool-${poolNum}-${slugify(poolName)}`;
    const subs = splitSubsections(section.body);
    const moodSub = subs.find((s) => s.heading === "");
    const mood = moodSub ? moodSub.body.replace(/\n+/g, " ").trim() : "";

    const items: SnippetItem[] = [];
    let idx = 0;
    for (const sub of subs) {
      if (!sub.heading) continue;
      idx += 1;
      const feelsLike = parseField(sub.body, "Feels like");
      const blocks = extractCodeBlocks(sub.body);
      const promptBlock = blocks.find((b) => b.lang === "text") ?? blocks[0];
      const codeBlock = blocks.find((b) => b !== promptBlock);

      items.push({
        id: `${poolCode.toLowerCase()}-${slugify(sub.heading)}`,
        code: `${poolCode}.${String(idx).padStart(2, "0")}`,
        poolId,
        poolCode,
        poolName,
        title: sub.heading,
        feelsLike,
        prompt: promptBlock?.code ?? "",
        codeSnippet: codeBlock?.code,
        codeLang: codeBlock?.lang,
      });
    }

    pools.push({
      id: poolId,
      code: poolCode,
      number: poolNum,
      name: poolName,
      mood,
      items,
    });
  }

  const totalCount = pools.reduce((sum, p) => sum + p.items.length, 0);
  if (pools.length === 0 || totalCount === 0) {
    throw new Error(
      `Failed to parse content/snippets.md: found ${pools.length} pools and ${totalCount} snippets.`
    );
  }

  return { intro, principles, note, pools, totalCount };
}

export function getPlaybookData(): PlaybookData {
  const filePath = path.join(CONTENT_DIR, "playbook.md");
  const raw = fs.readFileSync(filePath, "utf8");
  const sections = splitMarkdownSections(raw);

  // How to use
  const howSection = sections.find((s) =>
    s.heading.toLowerCase().startsWith("how to use")
  );
  let howToUseIntro = "";
  const howToUseSteps: string[] = [];
  let howToUseOutro = "";
  if (howSection) {
    let seenList = false;
    const introLines: string[] = [];
    const outroLines: string[] = [];
    for (const line of howSection.body.split("\n")) {
      const m = line.match(/^\d+\.\s+(.+)$/);
      if (m) {
        seenList = true;
        howToUseSteps.push(stripMarkdownBold(m[1]));
      } else if (!seenList && line.trim()) {
        introLines.push(line.trim());
      } else if (seenList && line.trim()) {
        outroLines.push(line.trim());
      }
    }
    howToUseIntro = introLines.join(" ");
    howToUseOutro = outroLines.join(" ");
  }

  // General habits
  const habitsSection = sections.find((s) =>
    s.heading.toLowerCase().startsWith("general habits")
  );
  let habitsIntro = "";
  const habits: { title: string; body: string }[] = [];
  let baseMotionRules = "";
  let habitsSources: PlaybookSourceLink[] = [];
  if (habitsSection) {
    const blocks = extractCodeBlocks(habitsSection.body);
    baseMotionRules = blocks[0]?.code ?? "";

    const withoutCode = habitsSection.body.replace(/```[\s\S]*?```/g, "");
    for (const line of withoutCode.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith("- **")) {
        const m = trimmed.match(/^-\s+\*\*([^*]+)\*\*\s*(.+)$/);
        if (m) {
          habits.push({
            title: m[1].replace(/\.$/, "").trim(),
            body: m[2].trim(),
          });
        }
      } else if (trimmed.toLowerCase().startsWith("sources:")) {
        habitsSources = parseLinks(trimmed);
      } else if (habits.length === 0) {
        habitsIntro += (habitsIntro ? " " : "") + trimmed;
      }
    }
  }

  // Effects
  const effects: PlaybookEffect[] = [];
  const parseEffectSection = (
    headingMatch: string,
    sectionLabel: "Starter effects" | "Head-tracking effects"
  ): { intro: string; sources: PlaybookSourceLink[] } => {
    const sec = sections.find((s) =>
      s.heading.toLowerCase().startsWith(headingMatch)
    );
    if (!sec) return { intro: "", sources: [] };
    const subs = splitSubsections(sec.body);
    const intro = subs.find((s) => s.heading === "")?.body.replace(/\n+/g, " ").trim() ?? "";
    let sources: PlaybookSourceLink[] = [];

    for (const sub of subs) {
      if (!sub.heading) continue;
      const m = sub.heading.match(/^(\d+)\.\s+(.+)$/);
      const rawNumber = m ? Number(m[1]) : effects.length + 1;
      const title = m ? m[2].trim() : sub.heading;
      const blocks = extractCodeBlocks(sub.body);
      const prompt = blocks[0]?.code ?? "";
      const whenItGoesWrong = parseField(sub.body, "When it goes wrong");

      const trailingSources = sub.body.match(/^Sources:\s*(.+)$/m);
      if (trailingSources) {
        sources = parseLinks(trailingSources[1]);
      }

      effects.push({
        id: `effect-${String(rawNumber).padStart(2, "0")}-${slugify(title)}`,
        number: String(rawNumber).padStart(2, "0"),
        rawNumber,
        section: sectionLabel,
        category: categorizeEffect(rawNumber),
        title,
        looksLike: parseField(sub.body, "Looks like"),
        useItFor: parseField(sub.body, "Use it for"),
        prompt,
        whenItGoesWrong,
        followUpPrompt: extractFollowUpQuote(whenItGoesWrong),
      });
    }
    return { intro, sources };
  };

  const starterMeta = parseEffectSection("starter effects", "Starter effects");
  const headMeta = parseEffectSection("head-tracking effects", "Head-tracking effects");

  // Changelog
  const changelogSection = sections.find((s) =>
    s.heading.toLowerCase().startsWith("new this week")
  );
  let changelogNote = "";
  const changelogRows: ChangelogRow[] = [];
  if (changelogSection) {
    const noteLines: string[] = [];
    for (const line of changelogSection.body.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith("|")) {
        const cols = trimmed
          .split("|")
          .slice(1, -1)
          .map((c) => c.trim());
        if (
          cols.length >= 3 &&
          cols[0].toLowerCase() !== "date" &&
          !/^[-:\s]+$/.test(cols[0])
        ) {
          changelogRows.push({
            date: cols[0],
            added: cols[1],
            notes: cols[2],
          });
        }
      } else {
        noteLines.push(trimmed);
      }
    }
    changelogNote = noteLines.join(" ");
  }

  // Sources
  const sourcesSection = sections.find((s) =>
    s.heading.toLowerCase() === "sources"
  );
  const sources: PlaybookSourceLink[] = sourcesSection
    ? parseLinks(sourcesSection.body)
    : [];

  if (effects.length === 0) {
    throw new Error("Failed to parse content/playbook.md: found 0 effects.");
  }

  const updatedDate = changelogRows[0]?.date ?? "Dec 14, 2026";

  return {
    updatedDate,
    howToUseIntro,
    howToUseSteps,
    howToUseOutro,
    habitsIntro,
    habits,
    baseMotionRules,
    habitsSources,
    starterIntro: starterMeta.intro,
    headTrackingIntro: headMeta.intro,
    headTrackingSources: headMeta.sources,
    effects,
    changelogNote,
    changelogRows,
    sources,
    totalCount: effects.length,
  };
}

function renderDispatchMarkdown(markdown: string): string {
  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens, depth }) {
    const text = this.parser.parseInline(tokens);
    // Keep semantic hierarchy: dispatch section heading is h3, subheadings h4
    const level = Math.min(Math.max(depth + 1, 3), 5);
    const id = slugify(text.replace(/<[^>]+>/g, ""));
    return `<h${level} id="${id}">${text}</h${level}>\n`;
  };
  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens);
    const isExternal = /^https?:\/\//i.test(href);
    const titleAttr = title ? ` title="${title.replace(/"/g, "&quot;")}"` : "";
    const targetAttr = isExternal
      ? ' target="_blank" rel="noopener noreferrer"'
      : "";
    return `<a href="${href}"${titleAttr}${targetAttr}>${text}</a>`;
  };
  renderer.table = function (token) {
    const headerCells = token.header
      .map((cell) => `<th>${this.parser.parseInline(cell.tokens)}</th>`)
      .join("");
    const bodyRows = token.rows
      .map((row) => {
        const cells = row
          .map((cell) => `<td>${this.parser.parseInline(cell.tokens)}</td>`)
          .join("");
        return `<tr>${cells}</tr>`;
      })
      .join("\n");
    return `<div class="pit-table-wrap"><table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table></div>\n`;
  };

  return marked.parse(markdown, {
    renderer,
    gfm: true,
    breaks: false,
  }) as string;
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateHighlight(text: string, maxLen = 140): string {
  const clean = stripInlineMarkdown(text);
  // Prefer the first sentence when it fits comfortably
  const sentenceMatch = clean.match(/^(.{25,}?[.!?])(?:\s|$)/);
  if (sentenceMatch && sentenceMatch[1].length <= maxLen) {
    return sentenceMatch[1];
  }
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen).replace(/\s+\S*$/, "");
  return `${sliced.replace(/[,;:.\s]+$/, "")}…`;
}

function extractDispatchHighlights(markdown: string): string[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const bullets: string[] = [];

  for (const line of lines) {
    const match = line.match(/^-\s+(.+)$/);
    if (match) {
      bullets.push(truncateHighlight(match[1]));
      if (bullets.length === 3) return bullets;
    }
  }
  if (bullets.length > 0) return bullets;

  // Fallback: first 3 rows of the first Markdown table (col 1: col 2)
  const rows: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;
    const cols = trimmed
      .split("|")
      .slice(1, -1)
      .map((c) => stripInlineMarkdown(c));
    if (
      cols.length >= 2 &&
      cols[0].toLowerCase() !== "what" &&
      cols[0].toLowerCase() !== "technique" &&
      cols[0].toLowerCase() !== "tool" &&
      !/^[-:\s]+$/.test(cols[0])
    ) {
      rows.push(truncateHighlight(`${cols[0]}: ${cols[1]}`));
      if (rows.length === 3) return rows;
    }
  }
  return rows;
}

export function getDispatchesData(): DispatchItem[] {
  const dir = path.join(CONTENT_DIR, "dispatches");
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
  const items = files.map((file) => {
    const raw = fs.readFileSync(path.join(dir, file), "utf8");
    const { data, content } = matter(raw);
    const match = file.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/);
    const fileDate = match ? match[1] : "2026-12-14";
    const fileSlug = match ? match[2] : file.replace(/\.md$/, "");
    const dateStr = data.date
      ? new Date(data.date).toISOString().slice(0, 10)
      : fileDate;
    const words = content.trim().split(/\s+/).filter(Boolean).length;
    const readingMinutes = Math.max(1, Math.round(words / 220));

    return {
      slug: `${dateStr}-${fileSlug}`,
      date: dateStr,
      formattedDate: formatDate(dateStr),
      title: String(data.title ?? fileSlug),
      kind: String(data.kind ?? "Dispatch"),
      summary: String(data.summary ?? ""),
      readingMinutes,
      highlights: extractDispatchHighlights(content),
      html: renderDispatchMarkdown(content),
    };
  });

  if (items.length === 0) {
    throw new Error("Failed to parse content/dispatches/: found 0 dispatches.");
  }

  return items.sort((a, b) => b.date.localeCompare(a.date));
}

export function getPitData(): PitData {
  const snippets = getSnippetsData();
  const playbook = getPlaybookData();
  const dispatches = getDispatchesData();
  return {
    snippets,
    playbook,
    dispatches,
    totalItems: snippets.totalCount + playbook.totalCount + dispatches.length,
  };
}
