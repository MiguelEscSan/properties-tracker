import type { Settings } from "@/shared/domain/types";

export interface SettingsService {
  get(): Promise<Settings>;
}
