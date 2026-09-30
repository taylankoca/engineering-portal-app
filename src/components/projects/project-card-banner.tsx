import { getProjectCoverImage } from "@/lib/project-covers";
import type { Project } from "@/types";

interface ProjectCardBannerProps {
  project: Pick<Project, "id" | "cover_image">;
  children: React.ReactNode;
}

export function ProjectCardBanner({ project, children }: ProjectCardBannerProps) {
  const imageUrl = getProjectCoverImage(project);

  return (
    <div className="relative min-h-[120px] overflow-hidden p-4">
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
        style={{ backgroundImage: `url("${imageUrl}")` }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-primary/70" aria-hidden />
      <div
        className="absolute inset-0 bg-gradient-to-br from-primary/85 via-primary/60 to-white/30"
        aria-hidden
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
