import { seedProperties } from "../mock/seed";
import type { PropertiesService } from "./contract";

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
