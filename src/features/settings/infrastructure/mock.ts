import { seedSettings } from "@/shared/infrastructure/mock/seed";
import type { SettingsService } from "@/features/settings/application/port";

export function createMockSettingsService(): SettingsService {
  return {
    async get() {
      return structuredClone(seedSettings);
    },
  };
}
