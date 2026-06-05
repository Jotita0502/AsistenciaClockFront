export interface User {
  id: number;
  nombre: string;
  correo: string;
  password?: string;
  rol: 'ADMIN' | 'MANAGER' | 'EMPLEADO';
}
