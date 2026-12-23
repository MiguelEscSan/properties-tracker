import { seedOwners } from "@/shared/infrastructure/mock/seed";
import type { OwnersService } from "@/features/owners/application/port";

export function createMockOwnersService(): OwnersService {
  return {
    async list() {
      return structuredClone(seedOwners);
    },
  };
}
