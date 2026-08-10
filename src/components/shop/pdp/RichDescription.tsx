import { Check } from "lucide-react";

/**
 * Renders a WooCommerce plain-text description as structured content.
 *
 * Woo copy tends to arrive as loose text with "Heading:" lines, bullet
 * markers and "Label: value" spec lines. We parse those shapes so the PDP
 * can present real typography instead of one undifferentiated blob.
 */
type Block =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "specs"; rows: Array<{ label: string; value: string }> };

const BULLET = /^\s*(?:[•*\u2022\u2023\u25E6\u2043-]|\d+[.)])\s+/;

const isHeading = (line: string) =>
  /:$/.test(line.trim()) && line.trim().length <= 60 && !BULLET.test(line);

const asSpec = (line: string) => {
  const m = line.match(/^\s*([A-Za-z][A-Za-z0-9 /&'()-]{1,28}):\s+(.{1,120})$/);
  return m ? { label: m[1].trim(), value: m[2].trim() } : null;
};

export function parseDescription(text: string): Block[] {
  const blocks: Block[] = [];
  const lines = (text || "")
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .filter((l, i, arr) => !(l.trim() === "" && arr[i - 1]?.trim() === ""));

  let list: string[] = [];
  let specs: Array<{ label: string; value: string }> = [];
  let para: string[] = [];

  const flushList = () => {
    if (list.length) blocks.push({ kind: "list", items: list });
    list = [];
  };
  const flushSpecs = () => {
    if (specs.length) blocks.push({ kind: "specs", rows: specs });
    specs = [];
  };
  const flushPara = () => {
    const t = para.join(" ").trim();
    if (t) blocks.push({ kind: "paragraph", text: t });
    para = [];
  };
  const flushAll = () => {
    flushPara();
    flushList();
    flushSpecs();
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushAll();
      continue;
    }
    if (BULLET.test(line)) {
      flushPara();
      flushSpecs();
      list.push(line.replace(BULLET, "").trim());
      continue;
    }
    if (isHeading(line)) {
      flushAll();
      blocks.push({ kind: "heading", text: line.replace(/:$/, "").trim() });
      continue;
    }
    const spec = asSpec(line);
    if (spec) {
      flushPara();
      flushList();
      specs.push(spec);
      continue;
    }
    flushList();
    flushSpecs();
    para.push(line);
  }
  flushAll();
  return blocks;
}

/** Normalise text for duplicate detection between short + long copy. */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export default function RichDescription({
  text,
  omit,
}: {
  text: string;
  omit?: string;
}) {
  const omitKey = omit ? norm(omit) : "";
  const blocks = parseDescription(text).filter(
    (b) => !(b.kind === "paragraph" && omitKey && norm(b.text) === omitKey),
  );
  if (!blocks.length) return null;

  return (
    <div className="space-y-5">
      {blocks.map((block, i) => {
        if (block.kind === "heading") {
          return (
            <h4
              key={i}
              className="pt-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-foreground/60"
            >
              {block.text}
            </h4>
          );
        }
        if (block.kind === "paragraph") {
          return (
            <p key={i} className="text-[15px] leading-[1.75] text-foreground/75">
              {block.text}
            </p>
          );
        }
        if (block.kind === "list") {
          return (
            <ul key={i} className="grid gap-2.5 sm:grid-cols-2">
              {block.items.map((item, j) => (
                <li
                  key={j}
                  className="flex items-start gap-2.5 text-[14px] leading-[1.6] text-foreground/75"
                >
                  <span className="mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sage/12 text-sage">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <dl
            key={i}
            className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle bg-card/50"
          >
            {block.rows.map((row, j) => (
              <div key={j} className="flex gap-4 px-4 py-2.5 text-[13.5px]">
                <dt className="w-32 shrink-0 font-medium text-foreground/55">{row.label}</dt>
                <dd className="text-foreground/85">{row.value}</dd>
              </div>
            ))}
          </dl>
        );
      })}
    </div>
  );
}
