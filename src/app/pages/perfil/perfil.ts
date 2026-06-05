import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  AuthService,
  ChangePasswordRequest,
  UpdateProfileRequest,
} from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { User } from '../../shared/models/user.model';

@Component({
  selector: 'app-perfil',
  imports: [CommonModule, FormsModule],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  usuario: User | null = this.authService.getUsuario();

  perfilForm: UpdateProfileRequest = {
    nombre: this.usuario?.nombre ?? '',
    correo: this.usuario?.correo ?? '',
  };

  passwordForm: ChangePasswordRequest = {
    passwordActual: '',
    nuevaPassword: '',
    confirmarPassword: '',
  };

  actualizarPerfil(): void {
    if (!this.perfilForm.nombre.trim()) {
      this.toastService.error('El nombre es obligatorio');
      return;
    }

    if (!this.perfilForm.correo.trim()) {
      this.toastService.error('El correo es obligatorio');
      return;
    }

    this.authService.actualizarPerfil(this.perfilForm).subscribe({
      next: (response) => {
        this.toastService.success(response.mensaje);
        this.usuario = this.authService.getUsuario();
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudo actualizar el perfil',
        );
      },
    });
  }

  cambiarPassword(): void {
    if (!this.passwordForm.passwordActual.trim()) {
      this.toastService.error('La contraseña actual es obligatoria');
      return;
    }

    if (this.passwordForm.nuevaPassword.length < 6) {
      this.toastService.error(
        'La nueva contraseña debe tener mínimo 6 caracteres',
      );
      return;
    }

    if (
      this.passwordForm.nuevaPassword !== this.passwordForm.confirmarPassword
    ) {
      this.toastService.error('La confirmación no coincide');
      return;
    }

    this.authService.cambiarPassword(this.passwordForm).subscribe({
      next: (response) => {
        this.toastService.success(response.mensaje);

        setTimeout(() => {
          this.authService.logout();
          this.router.navigate(['/login']);
        }, 1200);
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudo cambiar la contraseña',
        );
      },
    });
  }
}
