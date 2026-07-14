import { Zoomable } from "@/components/mdx/zoomable";

interface FigureProps {
  caption: string;
  children: React.ReactNode;
}

/** Diagram/image container with required caption and fullscreen zoom. */
export function Figure({ caption, children }: FigureProps) {
  return (
    <figure className="my-8">
      <Zoomable label={caption}>
        <div className="bg-card overflow-x-auto rounded-lg border p-4">
          {children}
        </div>
      </Zoomable>
      <figcaption className="text-muted-foreground mt-2 text-center text-sm">
        {caption}
      </figcaption>
    </figure>
  );
}
