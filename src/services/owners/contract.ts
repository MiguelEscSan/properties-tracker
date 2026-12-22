import type { Owner } from "@/lib/types";

export interface OwnersService {
  list(): Promise<Owner[]>;
}
