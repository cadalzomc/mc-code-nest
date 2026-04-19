import { useMemo, useState } from "react";
import { tokenize, TOKEN_COLORS } from "@/lib/utils/highlight";

interface IProps {
  code: string;
  language?: string;
  onCopy?: () => void;
}

export const CodeBlock = ({ code, language = "ts", onCopy }: IProps) => {
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => code.split("\n"), [code]);
  const tokenizedLines = useMemo(() => {
    // tokenize whole code, then split tokens by newline so highlighting persists across lines
    const tokens = tokenize(code);
    const out: { type: keyof typeof TOKEN_COLORS; value: string }[][] = [[]];
    tokens.forEach((t) => {
      const parts = t.value.split("\n");
      parts.forEach((part, idx) => {
        if (part) out[out.length - 1].push({ type: t.type, value: part });
        if (idx < parts.length - 1) out.push([]);
      });
    });
    return out;
  }, [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopy?.();
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="rounded-md overflow-hidden border border-[#2d2d2d] flex flex-col"
      style={{ backgroundColor: "#1e1e1e" }}
    >
      <div
        className="flex items-center justify-between px-3 py-1.5 border-b border-[#2d2d2d]"
        style={{ backgroundColor: "#252526" }}
      >
        <span className="text-[10px] uppercase tracking-wider font-mono text-[#9ca3af]">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11px] font-medium text-[#d4d4d4] hover:bg-[#2d2d2d] transition-colors"
        >
          {copied ? (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="h-3 w-3 text-emerald-400"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-3 w-3"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>
      <div className="flex overflow-auto font-mono" style={{ fontSize: "13px", lineHeight: "1.6" }}>
        <div
          className="select-none text-right py-3 px-3 border-r border-[#2d2d2d]"
          style={{ color: "#6b7280", backgroundColor: "#1e1e1e", minWidth: "3ch" }}
          aria-hidden
        >
          {lines.map((_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>
        <pre className="py-3 px-4 flex-1 whitespace-pre" style={{ color: "#d4d4d4" }}>
          <code>
            {tokenizedLines.map((line, lIdx) => (
              <div key={lIdx} style={{ minHeight: "1.6em" }}>
                {line.length === 0
                  ? "\u00A0"
                  : line.map((tk, tIdx) => (
                      <span key={tIdx} style={{ color: TOKEN_COLORS[tk.type] }}>
                        {tk.value}
                      </span>
                    ))}
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
};
