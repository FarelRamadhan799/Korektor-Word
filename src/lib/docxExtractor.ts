import mammoth from "mammoth";
import type { DocxExtractionResult, DocxExtractionStats } from "@/types/correction";

function extractInlineText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? "";
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return "";
  }

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  if (tag === "br") {
    return "\n";
  }

  const childrenText = Array.from(el.childNodes).map(extractInlineText).join("");

  if (tag === "strong" || tag === "b") {
    const trimmed = childrenText.trim();
    return trimmed ? `**${trimmed}**` : "";
  }
  if (tag === "em" || tag === "i") {
    const trimmed = childrenText.trim();
    return trimmed ? `*${trimmed}*` : "";
  }

  return childrenText;
}

function cleanText(text: string): string {
  return text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

function extractTableToMarkdown(tableEl: HTMLElement): string {
  const rows = Array.from(tableEl.querySelectorAll("tr"));
  if (rows.length === 0) return "";

  const matrix: string[][] = rows.map((row) => {
    const cells = Array.from(row.querySelectorAll("th, td"));
    return cells.map((cell) =>
      extractInlineText(cell)
        .replace(/\r?\n+/g, " ")
        .replace(/\s+/g, " ")
        .replace(/\|/g, "\\|")
        .trim()
    );
  });

  const colCount = Math.max(...matrix.map((r) => r.length), 0);
  if (colCount === 0) return "";

  const normalized = matrix.map((row) => {
    const padded = [...row];
    while (padded.length < colCount) padded.push("");
    return padded;
  });

  const lines: string[] = [];
  lines.push(`| ${normalized[0].join(" | ")} |`);
  lines.push(`| ${Array(colCount).fill("---").join(" | ")} |`);

  for (let i = 1; i < normalized.length; i++) {
    lines.push(`| ${normalized[i].join(" | ")} |`);
  }

  return lines.join("\n");
}

function extractListToMarkdown(
  listEl: HTMLElement,
  ordered: boolean,
  depth = 0
): string[] {
  const lines: string[] = [];
  const indent = "  ".repeat(depth);
  let index = 1;

  const items = Array.from(listEl.children).filter(
    (child) => child.tagName.toLowerCase() === "li"
  ) as HTMLElement[];

  for (const li of items) {
    const inlineParts: string[] = [];
    const nestedBlocks: string[] = [];

    for (const child of Array.from(li.childNodes)) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const childEl = child as HTMLElement;
        const childTag = childEl.tagName.toLowerCase();
        if (childTag === "ul") {
          nestedBlocks.push(...extractListToMarkdown(childEl, false, depth + 1));
          continue;
        }
        if (childTag === "ol") {
          nestedBlocks.push(...extractListToMarkdown(childEl, true, depth + 1));
          continue;
        }
      }
      inlineParts.push(extractInlineText(child));
    }

    const itemText = inlineParts
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    if (itemText) {
      const marker = ordered ? `${index}.` : "-";
      lines.push(`${indent}${marker} ${itemText}`);
      index++;
    }

    lines.push(...nestedBlocks);
  }

  return lines;
}

function htmlToStructuredMarkdown(html: string): {
  markdown: string;
  stats: Omit<DocxExtractionStats, "wordCount" | "charCount">;
} {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const blocks: string[] = [];

  let paragraphCount = 0;
  let headingCount = 0;
  let listCount = 0;
  let tableCount = 0;
  const detectedChapters: string[] = [];

  const chapterRegex =
    /^(BAB\s+[IVXLC0-9]+|KATA PENGANTAR|DAFTAR ISI|DAFTAR GAMBAR|DAFTAR TABEL|DAFTAR PUSTAKA|LAMPIRAN|ABSTRAK|RINGKASAN)\b/i;

  function pushChapterIfMatched(text: string) {
    const cleaned = text.replace(/\*\*/g, "").replace(/\*/g, "").trim();
    if (chapterRegex.test(cleaned) && !detectedChapters.includes(cleaned)) {
      detectedChapters.push(cleaned);
    }
  }

  function walkBlock(node: Node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node.textContent ?? "").trim();
      if (text) {
        blocks.push(text);
        paragraphCount++;
        pushChapterIfMatched(text);
      }
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (/^h[1-6]$/.test(tag)) {
      const level = Number(tag[1]);
      const text = cleanText(extractInlineText(el)).replace(/\n+/g, " ");
      if (text) {
        const prefix = "#".repeat(Math.min(level, 6));
        blocks.push(`${prefix} ${text}`);
        headingCount++;
        pushChapterIfMatched(text);
      }
      return;
    }

    if (tag === "p") {
      const text = cleanText(extractInlineText(el));
      if (text) {
        blocks.push(text);
        paragraphCount++;
        pushChapterIfMatched(text);
      }
      return;
    }

    if (tag === "ul" || tag === "ol") {
      const listLines = extractListToMarkdown(el, tag === "ol", 0);
      if (listLines.length > 0) {
        blocks.push(listLines.join("\n"));
        listCount++;
        paragraphCount += listLines.length;
      }
      return;
    }

    if (tag === "table") {
      const mdTable = extractTableToMarkdown(el);
      if (mdTable) {
        blocks.push(mdTable);
        tableCount++;
      }
      return;
    }

    if (tag === "blockquote") {
      const text = cleanText(extractInlineText(el));
      if (text) {
        const quoted = text
          .split("\n")
          .map((line) => `> ${line}`)
          .join("\n");
        blocks.push(quoted);
        paragraphCount++;
      }
      return;
    }

    for (const child of Array.from(el.childNodes)) {
      walkBlock(child);
    }
  }

  for (const child of Array.from(doc.body.childNodes)) {
    walkBlock(child);
  }

  return {
    markdown: blocks.join("\n\n").trim(),
    stats: {
      paragraphCount,
      headingCount,
      listCount,
      tableCount,
      detectedChapters,
    },
  };
}

export async function extractDocxFile(file: File): Promise<DocxExtractionResult> {
  const arrayBuffer = await file.arrayBuffer();

  const [htmlResult, rawResult] = await Promise.all([
    mammoth.convertToHtml(
      { arrayBuffer },
      {
        includeDefaultStyleMap: true,
        styleMap: [
          "p[style-name='Heading 1'] => h1:fresh",
          "p[style-name='Heading 2'] => h2:fresh",
          "p[style-name='Heading 3'] => h3:fresh",
          "p[style-name='Title'] => h1:fresh",
          "p[style-name='Subtitle'] => h2:fresh",
        ],
      }
    ),
    mammoth.extractRawText({ arrayBuffer }),
  ]);

  const { markdown, stats } = htmlToStructuredMarkdown(htmlResult.value);
  const plainText = rawResult.value.trim();
  const finalMarkdown = markdown || plainText;

  const words = finalMarkdown
    .replace(/[#|*_`>-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return {
    markdownText: finalMarkdown,
    plainText,
    htmlPreview: htmlResult.value,
    stats: {
      ...stats,
      wordCount: words.length,
      charCount: finalMarkdown.length,
    },
  };
}
