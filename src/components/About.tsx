import Image from "next/image";
import { profile, education } from "@/content";
import { Section } from "./Section";

export function About() {
  return (
    <Section
      id="about"
      title="Backend depth, applied AI, and cloud that holds it together."
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="relative aspect-[4/5] w-full max-w-xs overflow-hidden rounded-lg border border-hairline bg-graphite lg:col-span-4">
          <Image
            src="/armaan.jpg"
            alt={`${profile.name}, ${profile.title}`}
            fill
            sizes="20rem"
            className="object-cover"
            style={{ objectPosition: "64% 20%" }}
          />
        </div>

        <div className="max-w-2xl lg:col-span-8">
          <div className="space-y-5 text-lg leading-relaxed text-body">
            {profile.about.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
          <p className="mt-8 border-t border-hairline pt-4 text-muted">
            {education.degree}, {education.school}. {education.period}.
          </p>
        </div>
      </div>
    </Section>
  );
}
