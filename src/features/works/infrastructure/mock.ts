import { seedWorks } from "@/shared/infrastructure/mock/seed";
import type { WorksService } from "@/features/works/application/port";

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
