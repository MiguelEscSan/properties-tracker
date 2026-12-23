import { seedProperties } from "@/shared/infrastructure/mock/seed";
import type { PropertiesService } from "@/features/properties/application/port";

export function createMockPropertiesService(): PropertiesService {
  return {
    async list() {
      return structuredClone(seedProperties);
    },
    async get(id) {
      return structuredClone(seedProperties.find((p) => p.id === id));
    },
  };
}
