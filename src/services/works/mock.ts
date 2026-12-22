import { seedWorks } from "../mock/seed";
import type { WorksService } from "./contract";

export function createMockWorksService(): WorksService {
  let works = structuredClone(seedWorks);
  return {
    async list() {
      return structuredClone(works);
    },
    async add(work) {
      works = [...works, structuredClone(work)];
    },
  };
}
