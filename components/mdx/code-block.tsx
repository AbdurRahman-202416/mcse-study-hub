import { codeToHtml } from "shiki";

import { CopyButton } from "@/components/mdx/copy-button";

interface CodeBlockProps {
  code: string;
  language: string;
  filename?: string;
}

/** Server component: highlights with shiki (dual theme) + copy button. */
export async function CodeBlock({ code, language, filename }: CodeBlockProps) {
  let html: string;
  try {
    html = await codeToHtml(code, {
      lang: language,
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: false,
    });
  } catch {
    html = await codeToHtml(code, {
      lang: "text",
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: false,
    });
  }

  return (
    <figure
      className="code-block group bg-card relative my-6 overflow-hidden rounded-lg border"
      data-language={language}
    >
      <div className="text-muted-foreground flex h-9 items-center justify-between border-b px-3 font-mono text-xs">
        <span>{filename ?? language}</span>
        <CopyButton text={code} />
      </div>
      <div
        className="overflow-x-auto text-sm [&_pre]:m-0 [&_pre]:bg-transparent! [&_pre]:p-4"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  );
}

/** MDX `pre` override — unwraps the <code> child produced by markdown fences. */
export async function MdxPre(props: React.HTMLAttributes<HTMLPreElement>) {
  const child = props.children as
    | { props?: { className?: string; children?: string; filename?: string } }
    | undefined;
  const className = child?.props?.className ?? "";
  const language = className.replace("language-", "") || "text";
  const code =
    typeof child?.props?.children === "string"
      ? child.props.children.replace(/\n$/, "")
      : "";
  return (
    <CodeBlock code={code} language={language} filename={child?.props?.filename} />
  );
}
