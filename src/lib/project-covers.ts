import type { Project } from "@/types";

const CONSTRUCTION_COVERS = [
  "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1517588172-edd061409920?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1590644365607-1c45aabd281d?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=800&q=80",
];

export function getProjectCoverImage(project: Pick<Project, "id" | "cover_image">) {
  if (project.cover_image) return project.cover_image;
  return CONSTRUCTION_COVERS[project.id % CONSTRUCTION_COVERS.length];
}
