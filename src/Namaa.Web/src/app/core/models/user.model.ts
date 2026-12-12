// Mirrors Namaa.Application.Users.Dtos.UserDto and the UpdateUserRequest contract.
export interface UserRecord {
  id: number;
  roleId: number;
  fullName: string;
  email: string | null;
  phoneNumber: string | null;
  isActive: boolean;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string | null;
  rowVersion: string;
}

export interface UpdateUserRequest {
  roleId: number;
  fullName: string;
  email: string | null;
  phoneNumber: string | null;
  isActive: boolean;
  rowVersion: string;
}
