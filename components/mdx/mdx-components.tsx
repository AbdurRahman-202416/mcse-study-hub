import type { MDXComponents } from "mdx/types";

import { Bn } from "@/components/mdx/bn";
import { Callout, ExamTip } from "@/components/mdx/callout";
import { MdxPre } from "@/components/mdx/code-block";
import { CommonMistakes, KeyPoints } from "@/components/mdx/key-points";
import { Definition } from "@/components/mdx/definition";
import { ExamPaper } from "@/components/mdx/exam-paper";
import { Figure } from "@/components/mdx/figure";
import { Mermaid } from "@/components/mdx/mermaid";
import { QuestionCard } from "@/components/mdx/question-card";
import { RevisionBox } from "@/components/mdx/revision-box";
import { Steps } from "@/components/mdx/steps";
import { Zoomable } from "@/components/mdx/zoomable";

export const mdxComponents: MDXComponents = {
  pre: MdxPre,
  table: (props) => (
    <div className="my-6 overflow-x-auto rounded-lg border">
      <table {...props} className="my-0!" />
    </div>
  ),
  img: (props) => (
    <Zoomable label={props.alt ?? "image"}>
      {/* Static export: plain img with lazy loading; next/image adds nothing here. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...props}
        alt={props.alt ?? ""}
        loading="lazy"
        className="mx-auto h-auto max-w-full rounded-lg border"
      />
    </Zoomable>
  ),
  Bn,
  Callout,
  CommonMistakes,
  Definition,
  ExamPaper,
  ExamTip,
  Figure,
  KeyPoints,
  Mermaid,
  QuestionCard,
  RevisionBox,
  Steps,
};
