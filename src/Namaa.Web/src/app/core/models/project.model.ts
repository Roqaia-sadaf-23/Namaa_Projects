export type ProjectStatus = 0 | 1 | 2 | 3 | 4;

// Mirrors Namaa.Application.Projects.Dtos.ProjectDto (camel-cased by ASP.NET Core JSON defaults).
export interface Project {
  id: number;
  customerId: number;
  sourceQuotationId: number | null;
  projectManagerId: number | null;
  projectCode: string;
  name: string;
  description: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  actualCompletionDate: string | null;
  status: ProjectStatus;
  progressPercentage: number;
  budgetAmount: number;
  createdByUserId: number;
  createdAt: string;
  updatedAt: string | null;
  rowVersion: string;
}
