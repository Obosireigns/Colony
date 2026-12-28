import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectDetails } from "@/components/app/projects/ProjectDetails";
import { ProjectHeader } from "@/components/app/projects/ProjectHeader";
import { AppPage } from "@/components/app/shell/AppPage";
import { projects } from "@/data/projects";

export const metadata: Metadata = { title: "Projects | Colony" };

/** The project pages to make ahead of time. */
export function generateStaticParams() {
  return projects.map(({ id }) => ({ id }));
}

export default function ProjectPage({ params }: PageProps<"/app/projects/[id]">) {
  return (
    <AppPage
      title="Projects"
      subtitle="Manage and track all your team’s projects."
    >
      <Suspense>
        <ProjectById params={params} />
      </Suspense>
    </AppPage>
  );
}

async function ProjectById({
  params,
}: Pick<PageProps<"/app/projects/[id]">, "params">) {
  const { id } = await params;
  const project = projects.find((item) => item.id === id);
  if (!project) notFound();

  /* The open tab is in the address, which the browser reads. Until then the
     name is already there. */
  return (
    <Suspense fallback={<ProjectHeader name={project.name} />}>
      <ProjectDetails {...project} />
    </Suspense>
  );
}
