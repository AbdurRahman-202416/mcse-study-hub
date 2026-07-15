import { MDXRemote } from "next-mdx-remote/rsc";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

import { mdxComponents } from "@/components/mdx/mdx-components";

/** Server-side MDX renderer used by the chapter reader. */
export function MdxContent({ source }: { source: string }) {
  return (
    <MDXRemote
      source={source}
      components={mdxComponents}
      options={{
        // next-mdx-remote strips ALL `{expression}` JSX attributes by
        // default (blockJS: true) — a safeguard for untrusted/user-authored
        // MDX. Our content is first-party (generated from the syllabus, not
        // user-submitted), and components like Mermaid (chart={`...`}) and
        // QuestionCard (marks={10}) require expression attributes to work
        // at all, so that protection must be disabled here.
        blockJS: false,
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          rehypePlugins: [rehypeSlug],
        },
      }}
    />
  );
}
