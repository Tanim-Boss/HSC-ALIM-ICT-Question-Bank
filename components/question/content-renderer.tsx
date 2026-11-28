/**
 * Defensive renderer for validated `rich_blocks` content documents.
 *
 * Security posture (§7.11 "read/render" rule): a validation failure must
 * never become a 500 or an injection sink. Every block is type-checked
 * field-by-field here; unknown or malformed blocks degrade to an inline
 * notice and the rest of the document keeps rendering. No HTML is ever
 * injected — all text reaches the DOM as React children — and no block
 * triggers a network request (assets render as placeholders because the API
 * exposes no asset URLs). KaTeX is not bundled; LaTeX renders as labelled
 * source, never as markup.
 *
 * The renderer is content-source agnostic: MCQ stems, CQ stems, options and
 * nested subquestion blocks all funnel through the same dispatch.
 */

import type { ReactNode } from 'react';

import { ImagePlaceholderIcon } from '@/components/staff-questions/icons';

/* ------------------------------------------------------------------------- */
/* Envelope handling                                                          */
/* ------------------------------------------------------------------------- */

interface RenderableDocument {
  readonly blocks: readonly unknown[];
}

function readDocument(document: unknown): RenderableDocument | null {
  if (typeof document !== 'object' || document === null || Array.isArray(document)) return null;
  const record = document as Record<string, unknown>;
  if (!Array.isArray(record.blocks)) return null;
  return { blocks: record.blocks };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function str(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function lang(value: unknown): string | undefined {
  return value === 'bn' || value === 'en' ? value : undefined;
}

/* ------------------------------------------------------------------------- */
/* Shared bits                                                                */
/* ------------------------------------------------------------------------- */

function BlockFallback({ type }: { readonly type: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-micro border border-dashed border-border-control px-2 py-1 text-caption text-muted-strong">
      <span aria-hidden="true">▢</span> Unsupported or malformed content block
      <code className="font-mono text-micro text-muted">{type}</code>
    </span>
  );
}

function alignClass(align: unknown): string {
  if (align === 'center') return 'text-center';
  if (align === 'end') return 'text-end';
  return 'text-start';
}

/* ------------------------------------------------------------------------- */
/* Individual blocks                                                          */
/* ------------------------------------------------------------------------- */

function Paragraph({ data }: { readonly data: Record<string, unknown> }) {
  const text = str(data.text);
  if (text === null) return <BlockFallback type="paragraph" />;
  return (
    <p lang={lang(data.lang)} className={`text-reading text-ink ${alignClass(data.align)}`}>
      {text}
    </p>
  );
}

const HEADING_CLASS = ['text-h4', 'text-h4', 'text-h5'] as const;

function Heading({ data }: { readonly data: Record<string, unknown> }) {
  const text = str(data.text);
  const level = typeof data.level === 'number' && Number.isInteger(data.level) ? data.level : 1;
  if (text === null) return <BlockFallback type="heading" />;
  const clamped = Math.min(3, Math.max(1, level));
  const className = `${HEADING_CLASS[clamped - 1] ?? 'text-h5'} text-ink`;
  const tag = clamped === 1 ? 'h2' : clamped === 2 ? 'h3' : 'h4';
  const Tag = tag as 'h2' | 'h3' | 'h4';
  return (
    <Tag lang={lang(data.lang)} className={className}>
      {text}
    </Tag>
  );
}

function List({ data }: { readonly data: Record<string, unknown> }) {
  const ordered = data.ordered === true;
  const items = Array.isArray(data.items) ? data.items : [];
  const parsed = items
    .map((item): { text: string; lang?: string } | null => {
      if (!isRecord(item)) return null;
      const text = str(item.text);
      if (text === null) return null;
      return { text, lang: lang(item.lang) };
    })
    .filter((item): item is { text: string; lang?: string } => item !== null);
  if (parsed.length === 0) return <BlockFallback type="list" />;
  const start =
    ordered && typeof data.start === 'number' && Number.isInteger(data.start) && data.start >= 1
      ? data.start
      : undefined;
  const itemNodes = parsed.map((item, index) => (
    <li key={index} lang={item.lang} className="text-reading text-ink">
      {item.text}
    </li>
  ));
  return ordered ? (
    <ol start={start} className="list-outside list-decimal space-y-1.5 ps-6">
      {itemNodes}
    </ol>
  ) : (
    <ul className="list-outside list-disc space-y-1.5 ps-6">{itemNodes}</ul>
  );
}

function Table({ data }: { readonly data: Record<string, unknown> }) {
  const rows = Array.isArray(data.rows) ? data.rows : [];
  const headerRow = data.headerRow === true;
  const caption = str(data.caption);
  const parsedRows = rows
    .map(
      (
        row,
      ): { cells: { text: string; header: boolean; colspan: number; align?: string }[] } | null => {
        if (!Array.isArray(row) || row.length === 0) return null;
        const cells: { text: string; header: boolean; colspan: number; align?: string }[] = [];
        for (const cell of row) {
          if (typeof cell === 'string') {
            cells.push({ text: cell, header: false, colspan: 1 });
            continue;
          }
          if (!isRecord(cell)) return null;
          const text = str(cell.text);
          if (text === null) return null;
          const colspan =
            typeof cell.colspan === 'number' && Number.isInteger(cell.colspan) && cell.colspan >= 1
              ? Math.min(8, cell.colspan)
              : 1;
          cells.push({
            text,
            header: cell.header === true,
            colspan,
            align: typeof cell.align === 'string' ? cell.align : undefined,
          });
        }
        return { cells };
      },
    )
    .filter(
      (
        row,
      ): row is { cells: { text: string; header: boolean; colspan: number; align?: string }[] } =>
        row !== null,
    );

  if (parsedRows.length === 0) return <BlockFallback type="table" />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-body text-ink">
        {caption !== null && (
          <caption className="mb-2 text-start text-caption text-muted-strong">{caption}</caption>
        )}
        <tbody>
          {parsedRows.map((row, rowIndex) => (
            <tr key={rowIndex} className={rowIndex % 2 === 1 ? 'bg-canvas' : undefined}>
              {row.cells.map((cell, cellIndex) => {
                const asHeader = cell.header || (headerRow && rowIndex === 0);
                const className = `border border-border px-3 py-2 align-top ${
                  cell.align === 'center'
                    ? 'text-center'
                    : cell.align === 'end'
                      ? 'text-end'
                      : 'text-start'
                } ${asHeader ? 'bg-canvas font-strong' : ''}`;
                return asHeader ? (
                  <th key={cellIndex} colSpan={cell.colspan} className={className} scope="col">
                    {cell.text}
                  </th>
                ) : (
                  <td key={cellIndex} colSpan={cell.colspan} className={className}>
                    {cell.text}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AssetNotice({
  kind,
  alt,
  assetId,
  caption,
  description,
}: {
  readonly kind: 'image' | 'flowchart';
  readonly alt: string;
  readonly assetId: string;
  readonly caption: string | null;
  readonly description: string | null;
}) {
  return (
    <figure className="rounded-card border border-border bg-canvas p-4">
      <div className="flex items-start gap-3">
        <ImagePlaceholderIcon className="mt-0.5 h-6 w-6 shrink-0 text-muted-strong" />
        <div className="min-w-0">
          <p className="text-body font-strong text-ink">
            {kind === 'image' ? 'Image' : 'Flowchart'} asset — staff preview unavailable
          </p>
          <p className="mt-1 text-body text-muted-strong">{alt}</p>
          {description !== null && (
            <p className="mt-1 text-small text-muted-strong">{description}</p>
          )}
          <p className="mt-2 font-mono text-micro text-muted" title={assetId}>
            asset {assetId.slice(0, 8)}…
          </p>
        </div>
      </div>
      {caption !== null && (
        <figcaption className="mt-2 text-caption text-muted-strong">{caption}</figcaption>
      )}
    </figure>
  );
}

function ImageBlock({ data }: { readonly data: Record<string, unknown> }) {
  const assetId = str(data.assetId);
  const alt = str(data.alt) ?? str(data.longDescription);
  if (assetId === null || alt === null) return <BlockFallback type="image" />;
  return (
    <AssetNotice
      kind="image"
      alt={alt}
      assetId={assetId}
      caption={str(data.caption)}
      description={str(data.longDescription)}
    />
  );
}

function FlowchartBlock({ data }: { readonly data: Record<string, unknown> }) {
  const assetId = str(data.assetId);
  const alt = str(data.alt);
  if (assetId === null || alt === null) return <BlockFallback type="flowchart" />;
  return (
    <AssetNotice
      kind="flowchart"
      alt={alt}
      assetId={assetId}
      caption={str(data.caption)}
      description={str(data.description)}
    />
  );
}

function MathBlock({ data }: { readonly data: Record<string, unknown> }) {
  const latex = str(data.latex);
  if (latex === null) return <BlockFallback type="math" />;
  const label = str(data.label);
  const block = data.display !== 'inline';
  return (
    <div>
      <span className="mb-1 inline-block rounded-micro border border-border bg-canvas px-1.5 py-0.5 text-micro font-medium uppercase tracking-wide text-muted-strong">
        Math{block ? ' · block' : ' · inline'}
      </span>
      <code
        lang="en"
        className={`block overflow-x-auto rounded-control border border-border bg-canvas px-3 py-2 font-mono text-code text-ink ${
          block ? '' : 'inline-block'
        }`}
      >
        {latex}
      </code>
      {label !== null && <p className="mt-1 text-caption text-muted-strong">{label}</p>}
    </div>
  );
}

const CODE_LANGUAGE_LABEL: Record<string, string> = {
  c: 'C',
  html: 'HTML',
  sql: 'SQL',
  pseudo: 'Pseudocode',
};

function CodeBlock({ data }: { readonly data: Record<string, unknown> }) {
  const code = str(data.code);
  const language = typeof data.language === 'string' ? data.language : null;
  if (code === null || language === null) return <BlockFallback type="code" />;
  const caption = str(data.caption);
  return (
    <figure>
      <div className="mb-1 flex items-center gap-2">
        <span className="rounded-micro bg-elevated px-1.5 py-0.5 font-mono text-micro font-medium text-code-ink">
          {CODE_LANGUAGE_LABEL[language] ?? language}
        </span>
        {caption !== null && <span className="text-caption text-muted-strong">{caption}</span>}
      </div>
      <pre className="code-surface overflow-x-auto p-4">
        <code>{code}</code>
      </pre>
    </figure>
  );
}

const CALLOUT_STYLE = {
  info: { label: 'Information', className: 'border-information-border bg-information-bg' },
  warning: { label: 'Warning', className: 'border-warning-border bg-warning-bg' },
  important: { label: 'Important', className: 'border-error-border bg-error-bg' },
} as const;

function CalloutBlock({ data }: { readonly data: Record<string, unknown> }) {
  const text = str(data.text);
  const kind = data.kind === 'warning' || data.kind === 'important' ? data.kind : 'info';
  if (text === null) return <BlockFallback type="callout" />;
  const style = CALLOUT_STYLE[kind];
  const title = str(data.title);
  return (
    <aside role="note" className={`rounded-card border px-4 py-3 ${style.className}`}>
      <p className="text-label uppercase tracking-wide text-muted-strong">{title ?? style.label}</p>
      <p lang={lang(data.lang)} className="mt-1 text-body text-ink">
        {text}
      </p>
    </aside>
  );
}

/** CQ part rendering: ক / খ / গ / ঘ with its mark allocation. */
function SubquestionBlock({ data }: { readonly data: Record<string, unknown> }) {
  const part = str(data.part);
  const maxMarks = typeof data.maxMarks === 'number' ? data.maxMarks : null;
  if (part === null || maxMarks === null) return <BlockFallback type="subquestion" />;
  const instruction = str(data.instruction);
  const nested = Array.isArray(data.blocks) ? data.blocks : [];
  return (
    <section
      aria-label={`Part ${part}`}
      className="rounded-card border border-border bg-surface p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-baseline gap-2">
          <span lang="bn" className="text-h4 text-ink">
            ({part})
          </span>
          <span className="font-mono text-small tabular-nums text-muted-strong">
            {maxMarks} {maxMarks === 1 ? 'mark' : 'marks'}
          </span>
        </p>
        {instruction !== null && <p className="text-small text-muted-strong">{instruction}</p>}
      </div>
      {nested.length > 0 && (
        <div className="mt-3 space-y-3 border-t border-border pt-3">
          {nested.map((block, index) => (
            <BlockSwitch key={index} block={block} />
          ))}
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------------- */
/* Dispatch                                                                   */
/* ------------------------------------------------------------------------- */

function BlockSwitch({ block }: { readonly block: unknown }) {
  if (!isRecord(block)) return <BlockFallback type="(malformed)" />;
  const type = typeof block.type === 'string' ? block.type : '(unknown)';
  const data = isRecord(block.data) ? block.data : null;
  if (data === null) return <BlockFallback type={type} />;
  switch (type) {
    case 'paragraph':
      return <Paragraph data={data} />;
    case 'heading':
      return <Heading data={data} />;
    case 'list':
      return <List data={data} />;
    case 'table':
      return <Table data={data} />;
    case 'image':
      return <ImageBlock data={data} />;
    case 'math':
      return <MathBlock data={data} />;
    case 'code':
      return <CodeBlock data={data} />;
    case 'flowchart':
      return <FlowchartBlock data={data} />;
    case 'callout':
      return <CalloutBlock data={data} />;
    case 'subquestion':
      return <SubquestionBlock data={data} />;
    default:
      return <BlockFallback type={type} />;
  }
}

/* ------------------------------------------------------------------------- */
/* Public components                                                          */
/* ------------------------------------------------------------------------- */

/** Renders a validated or unvalidated `rich_blocks` document, never throwing. */
export function RichBlocks({ document }: { readonly document: unknown }): ReactNode {
  const parsed = readDocument(document);
  if (parsed === null) {
    return (
      <p className="rounded-card border border-error-border bg-error-bg px-4 py-3 text-body text-error-body">
        This question’s content could not be read. It may use an unsupported format.
      </p>
    );
  }
  return (
    <div className="space-y-4">
      {parsed.blocks.map((block, index) => (
        <BlockSwitch key={index} block={block} />
      ))}
    </div>
  );
}
