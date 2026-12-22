import { seedSettings } from "../mock/seed";
import type { SettingsService } from "./contract";

export function createMockSettingsService(): SettingsService {
  return {
    async get() {
      return structuredClone(seedSettings);
    },
  };
}
