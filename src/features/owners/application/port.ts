import type { Owner } from "@/shared/domain/types";

export interface OwnersService {
  list(): Promise<Owner[]>;
}
