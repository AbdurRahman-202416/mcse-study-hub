"use client";

import * as React from "react";
import { useTheme } from "next-themes";

import { Zoomable } from "@/components/mdx/zoomable";

let mermaidId = 0;

/**
 * mermaid.render() mutates shared global parser/config state internally
 * and is not safe to call concurrently — a page with multiple diagrams
 * would otherwise race. Serialize every render() call through one queue,
 * app-wide.
 */
let renderQueue: Promise<unknown> = Promise.resolve();

function queueMermaidRender<T>(task: () => Promise<T>): Promise<T> {
  const result = renderQueue.then(task, task);
  renderQueue = result.catch(() => undefined);
  return result;
}

interface MermaidProps {
  chart: string;
  caption?: string;
}

export function Mermaid({ chart, caption }: MermaidProps) {
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = React.useState<string>("");
  const [error, setError] = React.useState(false);
  const isDark = resolvedTheme === "dark" || resolvedTheme === "oled";

  React.useEffect(() => {
    let cancelled = false;

    void queueMermaidRender(async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "loose",
          theme: isDark ? "dark" : "neutral",
          fontFamily: "var(--font-plex-sans), sans-serif",
        });
        const { svg } = await mermaid.render(`mermaid-${mermaidId++}`, chart.trim());
        if (!cancelled) setSvg(svg);
      } catch {
        if (!cancelled) setError(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [chart, isDark]);

  if (error) {
    return (
      <pre className="bg-muted my-6 overflow-x-auto rounded-lg border p-4 text-xs">
        {chart}
      </pre>
    );
  }

  const diagram = (
    <div
      role="img"
      aria-label={caption ?? "Diagram"}
      className="bg-card flex justify-center overflow-x-auto rounded-lg border p-4 [&_svg]:max-w-full"
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    >
      {svg ? undefined : (
        <span className="text-muted-foreground animate-pulse py-10 text-sm">
          Rendering diagram…
        </span>
      )}
    </div>
  );

  return (
    <figure className="my-8">
      <Zoomable label={caption ?? "diagram"}>{diagram}</Zoomable>
      {caption ? (
        <figcaption className="text-muted-foreground mt-2 text-center text-sm">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
