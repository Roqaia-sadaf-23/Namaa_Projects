export const NAMAA_ROLES = {
  Administrator: 'Administrator',
  ProjectManager: 'ProjectManager',
  Sales: 'Sales',
  Accountant: 'Accountant',
  HR: 'HR',
  Procurement: 'Procurement',
  Employee: 'Employee',
} as const;

export type NamaaRole = (typeof NAMAA_ROLES)[keyof typeof NAMAA_ROLES];

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface RegistrationResponse {
  id: number;
  email: string;
  requiresApproval: boolean;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface LogoutRequest {
  refreshToken: string;
}

// Exact camel-cased contract returned by AuthTokenDto.
export interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
}

interface AuthSession {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: number;
  refreshTokenExpiresAt: number;
  roles: readonly string[];
  email: string | null;
}

export type { AuthSession };
