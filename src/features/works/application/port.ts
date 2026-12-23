import type { Work } from "@/shared/domain/types";

export interface WorksService {
  list(): Promise<Work[]>;
  add(work: Work): Promise<void>;
}
