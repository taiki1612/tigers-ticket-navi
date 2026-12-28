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
    <div className="guide-markdown text-[15px] sm:text-base font-normal leading-[1.85] tracking-normal text-[#09090B]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] leading-[1.25] text-[#09090B] mt-2 mb-5">
              {children}
            </h1>
          ),
          h2: ({ children }) => {
            const text = extractPlainText(children).trim();
            const id = headingIdMap.get(text);
            return (
              <h2
                id={id}
                className="scroll-mt-20 mt-10 mb-4 flex items-center gap-2.5 border-b border-[#E4E4E7] pb-2.5 text-[19px] sm:text-[22px] font-bold tracking-[-0.015em] leading-[1.35] text-[#09090B]"
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-5 w-[3px] shrink-0 rounded-full bg-[#FFE201]"
                />
                <span>{children}</span>
              </h2>
            );
          },
          h3: ({ children }) => (
            <h3 className="mt-7 mb-3 text-base font-semibold tracking-normal leading-[1.4] text-[#09090B]">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="my-4 leading-[1.85] tracking-normal text-[#27272A]">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#09090B]">{children}</strong>
          ),
          ul: ({ children }) => (
            <ul className="my-4 space-y-2 pl-5 list-disc marker:text-[#71717A]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-4 space-y-2 pl-5 list-decimal marker:text-[#52525B] marker:font-mono">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-[1.85] tracking-normal text-[#27272A] pl-1">
              {children}
            </li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-6 rounded-r-md border-l-2 border-[#18181B] bg-[#FAFAFA] px-4 py-3 text-sm leading-[1.7] text-[#52525B]">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-8 border-[#E4E4E7]" />,
          table: ({ children }) => (
            <div className="my-6">
              <p className="sm:hidden text-[11px] text-[#71717A] text-right mb-1.5">
                表は横にスクロールできます
              </p>
              <div
                className="w-full overflow-x-auto rounded-lg border border-[#E4E4E7] bg-white"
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
            <thead className="bg-[#F4F4F5] border-b border-[#E4E4E7]">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-[#E4E4E7] bg-white">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-[#FAFAFA] transition-colors duration-150">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th
              scope="col"
              className="px-4 py-3 text-xs font-semibold text-[#09090B] whitespace-nowrap [font-variant-numeric:tabular-nums]"
            >
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-3 text-[#27272A] align-top leading-[1.6] [font-variant-numeric:tabular-nums]">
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
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#0A0A0A] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white hover:bg-[#27272A] transition-colors duration-150 align-middle my-1 ml-1"
                  >
                    <CalendarDays className="h-3.5 w-3.5 text-[#FFE201] shrink-0" />
                    <span>阪神チケットナビで日程を見る</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                );
              }

              return (
                <Link
                  href={internalPath}
                  className="text-[#0070F3] hover:underline underline-offset-4 transition-colors duration-150"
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
                className="inline-flex items-center gap-0.5 text-[#0070F3] hover:underline underline-offset-4 transition-colors duration-150 break-all sm:break-normal"
              >
                <span>{children}</span>
                <ExternalLink className="h-3.5 w-3.5 inline shrink-0 opacity-80" />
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
