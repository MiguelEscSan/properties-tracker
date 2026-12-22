import { seedOwners } from "../mock/seed";
import type { OwnersService } from "./contract";

export function createMockOwnersService(): OwnersService {
  return {
    async list() {
      return structuredClone(seedOwners);
    },
  };
}
