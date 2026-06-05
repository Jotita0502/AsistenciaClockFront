import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { LoginRequest } from '../../shared/models/login-request.model';
import { LoginResponse } from '../../shared/models/login-response.model';
import { User } from '../../shared/models/user.model';
export interface UpdateProfileRequest {
  nombre: string;
  correo: string;
}

export interface ChangePasswordRequest {
  passwordActual: string;
  nuevaPassword: string;
  confirmarPassword: string;
}
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = 'http://localhost:4567';

  constructor(private readonly http: HttpClient) {}

  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, data).pipe(
      tap((response) => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('usuario', JSON.stringify(response.usuario));
      }),
    );
  }
  actualizarPerfil(
    data: UpdateProfileRequest,
  ): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(`${this.apiUrl}/me`, data).pipe(
      tap(() => {
        const usuarioActual = this.getUsuario();

        if (usuarioActual) {
          const usuarioActualizado: User = {
            ...usuarioActual,
            nombre: data.nombre,
            correo: data.correo,
          };

          localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));
        }
      }),
    );
  }

  cambiarPassword(
    data: ChangePasswordRequest,
  ): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(
      `${this.apiUrl}/me/password`,
      data,
    );
  }
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUsuario(): User | null {
    const usuario = localStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getRol(): string | null {
    return this.getUsuario()?.rol ?? null;
  }
}
