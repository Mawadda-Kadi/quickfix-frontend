export type UserRole =
  | 'USER'
  | 'SUPPORT'
  | 'ADMIN';

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  enabled: boolean;
}

export interface UpdateUserRequest {
  username: string;
  email: string;
  role: UserRole;
  enabled: boolean;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  enabled: boolean;
}

export interface ResetPasswordRequest {
  newPassword: string;
  repeatPassword: string;
}
