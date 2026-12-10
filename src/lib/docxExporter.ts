import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";

function parseInlineRuns(text: string): TextRun[] {
  const runs: TextRun[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      runs.push(
        new TextRun({
          text: text.slice(lastIndex, match.index),
          font: "Times New Roman",
          size: 24,
        })
      );
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      runs.push(
        new TextRun({
          text: token.slice(2, -2),
          bold: true,
          font: "Times New Roman",
          size: 24,
        })
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      runs.push(
        new TextRun({
          text: token.slice(1, -1),
          italics: true,
          font: "Times New Roman",
          size: 24,
        })
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    runs.push(
      new TextRun({
        text: text.slice(lastIndex),
        font: "Times New Roman",
        size: 24,
      })
    );
  }

  if (runs.length === 0) {
    runs.push(
      new TextRun({
        text,
        font: "Times New Roman",
        size: 24,
      })
    );
  }

  return runs;
}

function isMarkdownTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?$/.test(trimmed);
}

function parseTableRowCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function buildDocxTable(tableLines: string[]): Table {
  const parsedRows = tableLines
    .filter((line) => !isMarkdownTableSeparator(line))
    .map(parseTableRowCells);

  const colCount = Math.max(...parsedRows.map((r) => r.length), 1);

  const rows = parsedRows.map((cells, rowIdx) => {
    const padded = [...cells];
    while (padded.length < colCount) padded.push("");

    return new TableRow({
      children: padded.map(
        (cellText) =>
          new TableCell({
            shading:
              rowIdx === 0
                ? {
                    type: ShadingType.SOLID,
                    color: "EEF2FF",
                    fill: "EEF2FF",
                  }
                : undefined,
            margins: {
              top: 100,
              bottom: 100,
              left: 140,
              right: 140,
            },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
              bottom: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
              left: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
              right: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
            },
            children: [
              new Paragraph({
                spacing: { after: 60 },
                children: [
                  new TextRun({
                    text: cellText.replace(/\*\*/g, ""),
                    bold: rowIdx === 0,
                    font: "Times New Roman",
                    size: 22,
                  }),
                ],
              }),
            ],
          })
      ),
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows,
  });
}

export async function exportRevisedTextToDocx(
  revisedText: string,
  originalFileName?: string
): Promise<void> {
  const lines = revisedText.replace(/\r\n/g, "\n").split("\n");
  const children: Array<Paragraph | Table> = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Markdown table block
    if (trimmed.startsWith("|") && trimmed.includes("|", 1)) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i].trim());
        i++;
      }
      if (tableLines.length > 0) {
        children.push(buildDocxTable(tableLines));
        children.push(new Paragraph({ text: "", spacing: { after: 120 } }));
      }
      continue;
    }

    // Headings (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].replace(/\*\*/g, "").trim();
      const headingLevelMap = [
        HeadingLevel.HEADING_1,
        HeadingLevel.HEADING_2,
        HeadingLevel.HEADING_3,
        HeadingLevel.HEADING_4,
        HeadingLevel.HEADING_5,
        HeadingLevel.HEADING_6,
      ];

      children.push(
        new Paragraph({
          heading: headingLevelMap[Math.min(level - 1, 5)],
          alignment:
            level === 1 && /^BAB\s+[IVXLC0-9]+/i.test(headingText)
              ? AlignmentType.CENTER
              : AlignmentType.LEFT,
          spacing: { before: 240, after: 120 },
          children: [
            new TextRun({
              text: headingText,
              bold: true,
              font: "Times New Roman",
              size: level === 1 ? 28 : level === 2 ? 26 : 24,
            }),
          ],
        })
      );
      i++;
      continue;
    }

    // Unmarked Chapter Headings (e.g. BAB I PENDAHULUAN)
    if (
      /^(BAB\s+[IVXLC0-9]+|KATA PENGANTAR|DAFTAR ISI|DAFTAR PUSTAKA|LAMPIRAN)\b/i.test(
        trimmed
      ) &&
      trimmed.length < 100
    ) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { before: 260, after: 140 },
          children: [
            new TextRun({
              text: trimmed.replace(/\*\*/g, ""),
              bold: true,
              font: "Times New Roman",
              size: 28,
            }),
          ],
        })
      );
      i++;
      continue;
    }

    // Bullet lists
    const bulletMatch = line.match(/^(\s*)[-*]\s+(.+)$/);
    if (bulletMatch) {
      const level = Math.min(Math.floor(bulletMatch[1].length / 2), 3);
      children.push(
        new Paragraph({
          bullet: { level },
          spacing: { after: 80, line: 360 },
          children: parseInlineRuns(bulletMatch[2].trim()),
        })
      );
      i++;
      continue;
    }

    // Numbered lists
    const orderedMatch = line.match(/^(\s*)(\d+\.)\s+(.+)$/);
    if (orderedMatch) {
      const indentLevel = Math.min(Math.floor(orderedMatch[1].length / 2), 3);
      children.push(
        new Paragraph({
          indent: { left: 360 + indentLevel * 360 },
          spacing: { after: 80, line: 360 },
          children: parseInlineRuns(`${orderedMatch[2]} ${orderedMatch[3].trim()}`),
        })
      );
      i++;
      continue;
    }

    // Regular paragraph
    children.push(
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        spacing: { after: 160, line: 360 },
        children: parseInlineRuns(trimmed),
      })
    );
    i++;
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440,
              right: 1440,
              bottom: 1440,
              left: 1700, // 3cm-ish left binding margin for PKL report
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const baseName = originalFileName
    ? originalFileName.replace(/\.docx$/i, "")
    : "laporan-pkl";
  anchor.href = url;
  anchor.download = `${baseName}-hasil-revisi.docx`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
