import type { Property } from "@/shared/domain/types";

export interface PropertiesService {
  list(): Promise<Property[]>;
  get(id: string): Promise<Property | undefined>;
}
