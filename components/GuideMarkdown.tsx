import type { ReactNode } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CalendarDays, ExternalLink, ArrowRight } from 'lucide-react';
import type { GuideHeading } from '@/lib/guides';

interface GuideMarkdownProps {
  content: string;
  headings: GuideHeading[];
}

function extractPlainText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join('');
  }
  if (node && typeof node === 'object' && 'props' in node) {
    const props = (node as { props?: { children?: ReactNode } }).props;
    return extractPlainText(props?.children);
  }
  return '';
}

function normalizeInternalPath(href: string): string | null {
  if (href.startsWith('/')) return href;
  try {
    const parsed = new URL(href);
    if (
      parsed.hostname === 'hanshin-tnavi.com' ||
      parsed.hostname === 'www.hanshin-tnavi.com'
    ) {
      return parsed.pathname && parsed.pathname !== '/'
        ? `${parsed.pathname}${parsed.search}${parsed.hash}`
        : '/';
    }
  } catch {
    return null;
  }
  return null;
}

export function GuideMarkdown({ content, headings }: GuideMarkdownProps) {
  const headingIdMap = new Map<string, string>();
  headings.forEach((h) => {
    if (!headingIdMap.has(h.text)) {
      headingIdMap.set(h.text, h.id);
    }
  });

  return (
    <div className="guide-markdown text-[15px] sm:text-base leading-8 text-slate-700">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-2xl sm:text-3xl font-black text-neutral-950 tracking-tight mt-2 mb-5">
              {children}
            </h1>
          ),
          h2: ({ children }) => {
            const text = extractPlainText(children).trim();
            const id = headingIdMap.get(text);
            return (
              <h2
                id={id}
                className="scroll-mt-24 mt-10 mb-4 flex items-center gap-2.5 border-b-2 border-slate-100 pb-2.5 text-lg sm:text-xl font-black text-neutral-950 tracking-tight"
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-5 w-1.5 shrink-0 rounded-full bg-[#FFE201] ring-1 ring-neutral-900/15"
                />
                <span>{children}</span>
              </h2>
            );
          },
          h3: ({ children }) => (
            <h3 className="mt-7 mb-3 text-base sm:text-lg font-extrabold text-neutral-900 flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-full bg-neutral-900 shrink-0"
              />
              <span>{children}</span>
            </h3>
          ),
          p: ({ children }) => (
            <p className="my-4 leading-7 sm:leading-8 text-slate-700">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-neutral-950">{children}</strong>
          ),
          ul: ({ children }) => (
            <ul className="my-4 space-y-2.5 pl-5 list-disc marker:text-neutral-900">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-4 space-y-2.5 pl-5 list-decimal marker:font-bold marker:text-neutral-900">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-7 text-slate-700 pl-1">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-6 rounded-r-xl border-l-4 border-[#FFE201] bg-slate-50 px-4 py-3 text-sm text-slate-600">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-8 border-slate-200" />,
          table: ({ children }) => (
            <div className="my-6">
              <p className="sm:hidden text-[11px] font-medium text-slate-400 text-right mb-1.5">
                ← 表は横にスクロールできます →
              </p>
              <div
                className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs"
                tabIndex={0}
                role="region"
                aria-label="試合日程表"
              >
                <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
                  {children}
                </table>
              </div>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-neutral-950 text-white border-b-2 border-[#FFE201]">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-slate-100 bg-white">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="even:bg-slate-50/70 hover:bg-yellow-50/50 transition-colors">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th
              scope="col"
              className="px-3.5 sm:px-4 py-3 text-xs font-black tracking-wide text-[#FFE201] whitespace-nowrap"
            >
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3.5 sm:px-4 py-3 text-slate-700 align-top leading-6">
              {children}
            </td>
          ),
          a: ({ href, children }) => {
            const url = href ?? '';
            const internalPath = normalizeInternalPath(url);
            const labelText = extractPlainText(children).trim();

            if (internalPath) {
              const isRawSiteUrl =
                labelText === 'https://hanshin-tnavi.com' ||
                labelText === 'https://hanshin-tnavi.com/';

              if (isRawSiteUrl) {
                return (
                  <Link
                    href={internalPath}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-3 py-1.5 text-xs sm:text-sm font-black text-[#FFE201] hover:bg-neutral-800 transition-colors shadow-xs align-middle my-1 ml-0.5"
                  >
                    <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                    <span>阪神チケットナビ（日程カレンダー）を見る</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                );
              }

              return (
                <Link
                  href={internalPath}
                  className="font-bold text-neutral-950 underline decoration-[#FFE201] decoration-2 underline-offset-4 hover:bg-yellow-100/70 rounded px-0.5 transition-colors"
                >
                  {children}
                </Link>
              );
            }

            return (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-bold text-neutral-950 underline decoration-[#FFE201] decoration-2 underline-offset-4 hover:bg-yellow-100/70 rounded px-0.5 transition-colors break-all sm:break-normal"
              >
                <span>{children}</span>
                <ExternalLink className="h-3.5 w-3.5 inline shrink-0 text-slate-500" />
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
