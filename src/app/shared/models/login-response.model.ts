import { User } from './user.model';

export interface LoginResponse {
  token: string;
  usuario: User;
}
