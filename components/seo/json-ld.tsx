import type { SubjectMeta } from "@/types/content";

function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function CourseJsonLd({ subject }: { subject: SubjectMeta }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Course",
        name: subject.title,
        courseCode: subject.code,
        description: subject.description,
        provider: {
          "@type": "CollegeOrUniversity",
          name: "National University, Bangladesh",
        },
      }}
    />
  );
}

export function LearningResourceJsonLd({
  title,
  description,
  minutes,
}: {
  title: string;
  description: string;
  minutes: number;
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "LearningResource",
        name: title,
        description,
        learningResourceType: "Reading",
        timeRequired: `PT${minutes}M`,
        educationalLevel: "Postgraduate",
        inLanguage: "en",
      }}
    />
  );
}
