import type { Metadata } from "next";

import { ToolPageHeader } from "@/components/subject/tool-page-header";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getBilingualSubjectCodes, getSubject, getViva } from "@/lib/content";
import type { VivaItem } from "@/types/content";

export const dynamicParams = false;

export function generateStaticParams(): { code: string }[] {
  return getBilingualSubjectCodes().map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `ভাইভা প্রস্তুতি · ${getSubject(code, "bn").title}` };
}

const CATEGORIES: { key: VivaItem["category"]; title: string; blurb: string }[] =
  [
    {
      key: "viva",
      title: "বিশ্ববিদ্যালয়ের ভাইভা প্রশ্ন",
      blurb: "মৌখিক পরীক্ষায় পরীক্ষক যেসব সংক্ষিপ্ত প্রশ্ন করতে পারেন।",
    },
    {
      key: "expected",
      title: "প্রত্যাশিত পরীক্ষার প্রশ্ন",
      blurb: "লিখিত পরীক্ষায় আসার সম্ভাবনা বেশি এমন প্রশ্ন, যার উত্তর আগে থেকে প্রস্তুত রাখা ভালো।",
    },
    {
      key: "interview",
      title: "চাকরির ইন্টারভিউ প্রশ্ন",
      blurb: "বাস্তব চাকরির ইন্টারভিউতে এই বিষয়টি যেভাবে আসে।",
    },
  ];

export default async function BnVivaPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code, "bn");
  const items = getViva(code, "bn");

  return (
    <div lang="bn" className="mx-auto max-w-3xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="ভাইভা ও ইন্টারভিউ প্রস্তুতি"
        blurb="জোরে বলে অনুশীলন করুন — তারপর প্রতিটি প্রশ্ন খুলে মডেল উত্তরের সাথে মিলিয়ে দেখুন।"
        locale="bn"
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
