import type { Work } from "@/lib/types";

export interface WorksService {
  list(): Promise<Work[]>;
  add(work: Work): Promise<void>;
}
