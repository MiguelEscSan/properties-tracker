import type { Settings } from "@/lib/types";

export interface SettingsService {
  get(): Promise<Settings>;
}
