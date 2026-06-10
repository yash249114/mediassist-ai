// Lightweight markdown renderer (headings, bold, lists, paragraphs).
// Avoids extra deps; the AI returns simple structured markdown.
export function Markdown({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let listBuffer: string[] = [];
  let key = 0;

  const flushList = () => {
    if (listBuffer.length) {
      blocks.push(
        <ul key={`ul-${key++}`} className="my-2 list-disc space-y-1 pl-5">
          {listBuffer.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      listBuffer = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flushList();
      continue;
    }
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (bullet) {
      listBuffer.push(bullet[1]);
      continue;
    }
    flushList();
    const h3 = line.match(/^###\s+(.*)$/);
    const h2 = line.match(/^##\s+(.*)$/);
    const h1 = line.match(/^#\s+(.*)$/);
    if (h1) {
      blocks.push(
        <h2 key={key++} className="mt-3 text-lg font-semibold text-foreground">
          {renderInline(h1[1])}
        </h2>,
      );
    } else if (h2) {
      blocks.push(
        <h3 key={key++} className="mt-3 text-base font-semibold text-foreground">
          {renderInline(h2[1])}
        </h3>,
      );
    } else if (h3) {
      blocks.push(
        <h4 key={key++} className="mt-2 text-sm font-semibold text-foreground">
          {renderInline(h3[1])}
        </h4>,
      );
    } else {
      blocks.push(
        <p key={key++} className="my-1.5 leading-relaxed">
          {renderInline(line)}
        </p>,
      );
    }
  }
  flushList();
  return <div className="text-sm text-foreground/90">{blocks}</div>;
}

function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {p.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{p}</span>;
  });
}
