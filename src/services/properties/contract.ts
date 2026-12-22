import type { Property } from "@/lib/types";

export interface PropertiesService {
  list(): Promise<Property[]>;
  get(id: string): Promise<Property | undefined>;
}
