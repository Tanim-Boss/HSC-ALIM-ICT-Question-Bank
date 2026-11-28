import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RichBlocks } from '@/components/question/content-renderer';

function doc(blocks: unknown[]) {
  return { format: 'rich_blocks', version: 1, blocks };
}

describe('RichBlocks', () => {
  it('renders a paragraph with its Bengali language tag', () => {
    render(
      <RichBlocks
        document={doc([
          { type: 'paragraph', data: { text: 'নেটওয়ার্কের টপোলজি ব্যাখ্যা করো', lang: 'bn' } },
        ])}
      />,
    );
    const paragraph = screen.getByText('নেটওয়ার্কের টপোলজি ব্যাখ্যা করো');
    expect(paragraph).toHaveAttribute('lang', 'bn');
  });

  it('renders list items as a real list', () => {
    render(
      <RichBlocks
        document={doc([
          {
            type: 'list',
            data: {
              ordered: true,
              start: 3,
              items: [{ text: 'alpha' }, { text: 'beta' }],
            },
          },
        ])}
      />,
    );
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    expect(list).toHaveAttribute('start', '3');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('renders a table with a header row and caption', () => {
    render(
      <RichBlocks
        document={doc([
          {
            type: 'table',
            data: {
              caption: 'Ports',
              headerRow: true,
              rows: [
                ['Port', 'Service'],
                ['80', 'HTTP'],
              ],
            },
          },
        ])}
      />,
    );
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Port' })).toBeInTheDocument();
    expect(screen.getByText('Ports')).toBeInTheDocument();
  });

  it('renders code on the dark code surface with a language label', () => {
    const { container } = render(
      <RichBlocks
        document={doc([
          { type: 'code', data: { language: 'c', code: 'int main(void) {}', caption: 'entry' } },
        ])}
      />,
    );
    expect(container.querySelector('.code-surface code')?.textContent).toBe('int main(void) {}');
    expect(screen.getByText('C')).toBeInTheDocument();
  });

  it('renders math as labelled source, never as markup', () => {
    const { container } = render(
      <RichBlocks document={doc([{ type: 'math', data: { latex: 'E = mc^2' } }])} />,
    );
    expect(screen.getByText('E = mc^2')).toBeInTheDocument();
    // No KaTeX HTML is produced and nothing is injected as HTML.
    expect(container.querySelector('.katex')).toBeNull();
  });

  it('renders an image asset as an accessible placeholder without network access', () => {
    const { container } = render(
      <RichBlocks
        document={doc([
          {
            type: 'image',
            data: { assetId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', alt: 'নেটওয়ার্ক ডায়াগ্রাম' },
          },
        ])}
      />,
    );
    expect(screen.getByText('নেটওয়ার্ক ডায়াগ্রাম')).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
  });

  it('renders CQ subquestions with their mark allocations in document order', () => {
    render(
      <RichBlocks
        document={doc([
          { type: 'paragraph', data: { text: 'Stimulus text' } },
          {
            type: 'subquestion',
            data: {
              part: 'ক',
              maxMarks: 1,
              blocks: [{ type: 'paragraph', data: { text: 'Part ka' } }],
            },
          },
          {
            type: 'subquestion',
            data: {
              part: 'খ',
              maxMarks: 2,
              blocks: [{ type: 'paragraph', data: { text: 'Part kho' } }],
            },
          },
        ])}
      />,
    );
    const sections = screen.getAllByLabelText(/^Part/);
    expect(sections.map((section) => section.getAttribute('aria-label'))).toEqual([
      'Part ক',
      'Part খ',
    ]);
    expect(screen.getByText('1 mark')).toBeInTheDocument();
    expect(screen.getByText('2 marks')).toBeInTheDocument();
    expect(screen.getByText('Stimulus text')).toBeInTheDocument();
  });

  it('shows an inline notice for unknown blocks and keeps rendering the rest', () => {
    render(
      <RichBlocks
        document={doc([
          { type: 'hologram', data: {} },
          { type: 'paragraph', data: { text: 'still renders' } },
        ])}
      />,
    );
    expect(screen.getByText(/Unsupported or malformed content block/)).toBeInTheDocument();
    expect(screen.getByText('still renders')).toBeInTheDocument();
  });

  it('renders markup-looking text as text, never as HTML', () => {
    const payload = '<img src=x onerror=alert(1)>';
    const { container } = render(
      <RichBlocks document={doc([{ type: 'paragraph', data: { text: payload } }])} />,
    );
    expect(screen.getByText(payload)).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
  });

  it('fails soft on a missing blocks array', () => {
    render(<RichBlocks document={{ format: 'rich_blocks', version: 1 }} />);
    expect(screen.getByText(/content could not be read/)).toBeInTheDocument();
  });

  it('fails soft on a completely invalid document', () => {
    render(<RichBlocks document="not a document" />);
    expect(screen.getByText(/content could not be read/)).toBeInTheDocument();
  });

  it('renders callouts with their kind label', () => {
    render(
      <RichBlocks
        document={doc([{ type: 'callout', data: { kind: 'warning', text: 'সাবধান' } }])}
      />,
    );
    expect(screen.getByText('Warning')).toBeInTheDocument();
    expect(screen.getByText('সাবধান')).toBeInTheDocument();
  });
});
