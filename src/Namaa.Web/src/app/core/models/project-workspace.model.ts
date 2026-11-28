export interface ProjectStageRecord { id: number; projectId: number; name: string; description: string | null; stageOrder: number; startDate: string | null; endDate: string | null; status: string; progressPercentage: number; createdAt: string; }
export interface CreateProjectStageRequest { name: string; stageOrder: number; status: string; description: string | null; startDate: string | null; endDate: string | null; }
export interface UpdateProjectStageRequest extends CreateProjectStageRequest { progressPercentage: number; }
export interface ProjectTaskRecord { id: number; projectId: number; parentTaskId: number | null; assignedToUserId: number | null; title: string; description: string | null; status: number; priority: number; startDate: string | null; dueDate: string | null; completedAt: string | null; progressPercentage: number; createdByUserId: number; createdAt: string; updatedAt: string | null; stageId: number | null; taskType: string | null; rowVersion: string; }
export interface ProjectTaskRequest { title: string; priority: number; description: string | null; startDate: string | null; dueDate: string | null; assignedToUserId: number | null; stageId: number | null; taskType: string | null; }
export interface CreateProjectTaskRequest extends ProjectTaskRequest { parentTaskId: number | null; }
export interface UpdateProjectTaskRequest extends ProjectTaskRequest { rowVersion: string; }
export interface ProjectMemberRecord { id: number; projectId: number; userId: number; projectRole: string | null; joinedAt: string; leftAt: string | null; }
export interface ProjectCorrespondenceRecord { id: number; projectId: number; correspondenceType: string; subject: string; referenceNumber: string | null; correspondenceDate: string; notes: string | null; createdByUserId: number; createdAt: string; }
export interface ProjectCorrespondenceRequest { correspondenceType: string; subject: string; correspondenceDate: string; referenceNumber: string | null; notes: string | null; }
export interface ProjectFileRecord { id: number; projectId: number; uploadedByUserId: number; fileName: string; contentType: string | null; fileSizeBytes: number; description: string | null; uploadedAt: string; }
export interface UpdateProjectFileRequest { description: string | null; }
export interface ProjectStatusHistoryRecord { id: number; projectId: number; oldStatus: string | null; newStatus: string; reason: string | null; changedByUserId: number; changedAt: string; }
