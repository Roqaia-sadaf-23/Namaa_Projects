export interface RoleRecord {
  id: number;
  name: string;
  description: string | null;
}

export interface SaveRoleRequest {
  name: string;
  description: string | null;
}
