import React from "react";
import Link from "next/link";
import Image from "next/image";

interface BlogMarkdownProps {
  content: string;
}

export function BlogMarkdown({ content }: BlogMarkdownProps) {
  const parseInlineMarkdown = (text: string) => {
    const parts = text.split(/(\[.*?\]\(.*?\))|(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (!part) return null;

      const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
      if (linkMatch) {
        const isExternal = linkMatch[2].startsWith("http");
        return (
          <Link
            key={index}
            href={linkMatch[2]}
            className="text-brand-blue font-bold hover:underline transition-all"
            {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {linkMatch[1]}
          </Link>
        );
      }

      const boldMatch = part.match(/^\*\*(.*?)\*\*$/);
      if (boldMatch) {
        return (
          <strong key={index} className="text-brand-dark font-black">
            {boldMatch[1]}
          </strong>
        );
      }

      return part;
    });
  };

  const lines = content.trim().split("\n");
  const elements: React.ReactNode[] = [];
  let inTable = false;
  let tableRows: string[][] = [];
  let tableHeader: string[] = [];

  const flushTable = () => {
    if (tableRows.length > 0) {
      elements.push(
        <div key={`table-${elements.length}`} className="overflow-x-auto my-8">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50">
                {tableHeader.map((cell, i) => (
                  <th
                    key={i}
                    className="text-left px-4 py-3 font-bold text-brand-dark border border-slate-200"
                  >
                    {parseInlineMarkdown(cell.trim())}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row, ri) => (
                <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className="px-4 py-3 text-slate-600 border border-slate-200"
                    >
                      {parseInlineMarkdown(cell.trim())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableRows = [];
      tableHeader = [];
      inTable = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
      const cells = line.split("|").filter((c) => c.trim() !== "");
      if (!inTable) {
        inTable = true;
        tableHeader = cells;
      } else if (cells.every((c) => /^[-\s:]+$/.test(c.trim()))) {
        continue;
      } else {
        tableRows.push(cells);
      }
      continue;
    } else if (inTable) {
      flushTable();
    }

    if (line.trim() === "") {
      continue;
    } else if (line.startsWith("## ")) {
      elements.push(
        <h2 key={i} className="text-2xl font-black text-brand-dark tracking-tight mt-12 mb-4">
          {parseInlineMarkdown(line.replace("## ", ""))}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h3 key={i} className="text-xl font-black text-brand-dark tracking-tight mt-8 mb-3">
          {parseInlineMarkdown(line.replace("### ", ""))}
        </h3>
      );
    } else if (line.startsWith("- **")) {
      const match = line.match(/^- \*\*(.+?)\*\*:?\s*(.*)$/);
      if (match) {
        elements.push(
          <li key={i} className="flex items-start gap-3 text-slate-600 text-sm leading-relaxed ml-4 mb-2">
            <div className="w-1.5 h-1.5 rounded-full bg-brand-blue mt-2 shrink-0" />
            <span>
              <strong className="text-brand-dark">{parseInlineMarkdown(match[1])}:</strong>{" "}
              {parseInlineMarkdown(match[2])}
            </span>
          </li>
        );
      }
    } else if (line.startsWith("- ")) {
      elements.push(
        <li key={i} className="flex items-start gap-3 text-slate-600 text-sm leading-relaxed ml-4 mb-2">
          <div className="w-1.5 h-1.5 rounded-full bg-brand-blue mt-2 shrink-0" />
          <span>{parseInlineMarkdown(line.replace("- ", ""))}</span>
        </li>
      );
    } else if (line.trim().startsWith("![")) {
      const match = line.match(/!\[(.*?)\]\((.*?)\)/);
      if (match) {
        elements.push(
          <div key={i} className="relative w-full aspect-video my-8 rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
            <Image
              src={match[2]}
              alt={match[1] || "IPTV Canada Blog Image"}
              fill
              className="object-cover"
              sizes="(max-w-4xl) 100vw, 800px"
            />
          </div>
        );
      }
    } else if (/^\d+\.\s/.test(line.trim())) {
      const match = line.match(/^(\d+)\.\s(.+)$/);
      if (match) {
        elements.push(
          <li key={i} className="flex items-start gap-3 text-slate-600 text-sm leading-relaxed ml-4 mb-2">
            <span className="bg-brand-blue text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center mt-0.5 shrink-0">
              {match[1]}
            </span>
            <span>{parseInlineMarkdown(match[2])}</span>
          </li>
        );
      }
    } else {
      elements.push(
        <p key={i} className="text-slate-600 text-sm sm:text-base leading-relaxed mb-4">
          {parseInlineMarkdown(line)}
        </p>
      );
    }
  }

  flushTable();
  return <>{elements}</>;
}
