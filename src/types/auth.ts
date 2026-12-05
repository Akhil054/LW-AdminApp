export type AdminRole = 'ADMIN' | 'VIEWER';

export interface Admin {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
}
