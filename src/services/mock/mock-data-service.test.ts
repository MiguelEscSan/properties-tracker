import { describeDataService } from "../data-service.contract";
import { createMockDataService } from "./mock-data-service";

describeDataService("mock", createMockDataService);
