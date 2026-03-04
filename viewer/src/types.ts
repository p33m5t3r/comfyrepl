export interface ImageEntry {
  data: string;
  label?: string;
}

export interface Batch {
  id: string;
  images: ImageEntry[];
  timestamp: number;
}

export type ViewMode = "grid" | "zoom" | "diff";
