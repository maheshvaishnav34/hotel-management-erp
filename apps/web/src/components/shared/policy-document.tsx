import { MainContainer } from '@/components/layout/main-container';
import { MainLayout } from '@/components/layout/main-layout';

interface PolicySection {
  heading: string;
  body: string;
}

interface PolicyDocumentProps {
  title: string;
  updatedAt: string;
  intro: string;
  sections: PolicySection[];
}

export function PolicyDocument({ title, updatedAt, intro, sections }: PolicyDocumentProps) {
  return (
    <MainLayout>
      <section className="py-14">
        <MainContainer className="max-w-4xl space-y-8">
          <div className="space-y-2 border-b pb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Last updated: {updatedAt}
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            <p className="text-muted-foreground">{intro}</p>
          </div>

          <div className="space-y-6">
            {sections.map((section) => (
              <div key={section.heading} className="space-y-2">
                <h2 className="text-lg font-semibold text-foreground">{section.heading}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {section.body}
                </p>
              </div>
            ))}
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
