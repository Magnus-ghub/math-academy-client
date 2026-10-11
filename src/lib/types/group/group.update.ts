import { GroupStatus } from "@/lib/enums/group.enum";

export interface GroupUpdate {
  groupName?: string;
  groupDesc?: string;
  endDate?: string;
  groupStatus?: GroupStatus;
  endedAt?: string;
}