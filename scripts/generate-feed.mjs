import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const SITE_URL = "https://pit.artyfartybob.com";
const SITE_TITLE = "pit";
const SITE_DESCRIPTION =
  "A running feed on animation, interaction and UI craft for vibe coding, written in plain English.";

const dispatchesDir = path.join(process.cwd(), "content", "dispatches");
const outputPath = path.join(process.cwd(), "public", "feed.xml");

function escapeXml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function parseDateFromFilename(filename) {
  const match = filename.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/);
  if (!match) return { date: "2026-12-14", slug: filename.replace(/\.md$/, "") };
  return { date: match[1], slug: match[2] };
}

function main() {
  const files = fs.existsSync(dispatchesDir)
    ? fs.readdirSync(dispatchesDir).filter((file) => file.endsWith(".md"))
    : [];

  const entries = files
    .map((file) => {
      const raw = fs.readFileSync(path.join(dispatchesDir, file), "utf8");
      const { data } = matter(raw);
      const { date: fileDate, slug } = parseDateFromFilename(file);
      const dateStr = data.date
        ? new Date(data.date).toISOString().slice(0, 10)
        : fileDate;
      const isoDate = `${dateStr}T00:00:00.000Z`;
      const fullSlug = `${dateStr}-${slug}`;

      return {
        title: data.title ?? slug,
        summary: data.summary ?? "",
        isoDate,
        slug: fullSlug,
      };
    })
    .sort((a, b) => b.isoDate.localeCompare(a.isoDate))
    .slice(0, 20);

  const updated = entries[0]?.isoDate ?? new Date().toISOString();

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(SITE_TITLE)}</title>
  <subtitle>${escapeXml(SITE_DESCRIPTION)}</subtitle>
  <link href="${SITE_URL}/feed.xml" rel="self"/>
  <link href="${SITE_URL}/"/>
  <updated>${updated}</updated>
  <id>${SITE_URL}/</id>
${entries
  .map(
    (entry) => `  <entry>
    <title>${escapeXml(entry.title)}</title>
    <link href="${SITE_URL}/#${encodeURIComponent(entry.slug)}"/>
    <updated>${entry.isoDate}</updated>
    <id>${SITE_URL}/#${encodeURIComponent(entry.slug)}</id>
    <summary>${escapeXml(entry.summary)}</summary>
  </entry>`
  )
  .join("\n")}
</feed>
`;

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, xml, "utf8");
  console.log(`Generated public/feed.xml with ${entries.length} dispatch(es).`);
}

main();
