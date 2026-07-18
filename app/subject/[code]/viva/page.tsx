import type { Metadata } from "next";

import { ToolPageHeader } from "@/components/subject/tool-page-header";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getSubject, getViva } from "@/lib/content";
import { contentSubjectParams } from "@/lib/static-params";
import type { VivaItem } from "@/types/content";

export const dynamicParams = false;
export const generateStaticParams = contentSubjectParams;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Viva prep · ${getSubject(code).title}` };
}

const CATEGORIES: { key: VivaItem["category"]; title: string; blurb: string }[] =
  [
    {
      key: "viva",
      title: "University viva questions",
      blurb: "Short oral-exam questions your examiner is likely to ask.",
    },
    {
      key: "expected",
      title: "Expected exam questions",
      blurb: "High-probability written-exam questions to prepare answers for.",
    },
    {
      key: "interview",
      title: "Job interview questions",
      blurb: "How this subject shows up in real interviews.",
    },
  ];

export default async function VivaPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code);
  const items = getViva(code);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="Viva & interview prep"
        blurb="Practice answering out loud — then open each item to compare with a model answer."
      />
      {CATEGORIES.map(({ key, title, blurb }) => {
        const group = items.filter((v) => v.category === key);
        if (group.length === 0) return null;
        return (
          <section key={key} className="mb-8">
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="text-muted-foreground mt-1 mb-3 text-sm">{blurb}</p>
            <Accordion type="single" collapsible className="w-full">
              {group.map((v) => (
                <AccordionItem key={v.id} value={v.id}>
                  <AccordionTrigger className="text-left">
                    {v.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground wrap-break-word whitespace-pre-wrap">
                    {v.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        );
      })}
    </div>
  );
}
