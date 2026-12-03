import React from 'react';

interface MarkdownTextProps {
  content: string;
  className?: string;
}

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-xs text-cyan-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MarkdownText: React.FC<MarkdownTextProps> = ({ content, className = '' }) => {
  const lines = content.split('\n');

  return (
    <div className={`space-y-2 text-sm leading-relaxed text-slate-200 ${className}`}>
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={index} className="h-1" />;
        }

        if (line.startsWith('### ')) {
          return (
            <h4 key={index} className="pt-1 font-display text-sm font-semibold text-cyan-300">
              {renderInline(line.slice(4))}
            </h4>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <h3 key={index} className="pt-1 font-display text-base font-semibold text-white">
              {renderInline(line.slice(3))}
            </h3>
          );
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={index} className="flex items-start gap-2.5 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
              <p className="flex-1 text-slate-200">{renderInline(line.slice(2))}</p>
            </div>
          );
        }
        const numberedMatch = line.match(/^(\d+)\.\s+(.*)$/);
        if (numberedMatch) {
          return (
            <div key={index} className="flex items-start gap-2.5 pl-1">
              <span className="font-mono text-xs font-semibold text-cyan-400 tabular-nums mt-0.5">
                {numberedMatch[1]}.
              </span>
              <p className="flex-1 text-slate-200">{renderInline(numberedMatch[2])}</p>
            </div>
          );
        }
        return (
          <p key={index} className="text-slate-200">
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
};
