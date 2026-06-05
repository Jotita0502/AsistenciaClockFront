import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { TimerService } from '../../../core/services/timer.service';
import { Timer } from '../../models/timer.model';
import { User } from '../../models/user.model';
import { ConfirmModal } from '../confirm-modal/confirm-modal';
import { Toast } from '../toast/toast';
import { ToastService } from '../../../core/services/toast.service';
@Component({
  selector: 'app-layout',
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    Toast,
    ConfirmModal,
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout implements OnInit, OnDestroy {
  usuario: User | null = null;
  timerActivo: Timer | null = null;
  tiempoActual = '00:00:00';
  intervaloTimer: ReturnType<typeof setInterval> | null = null;
  menuUsuarioAbierto = false;

  constructor(
    private readonly authService: AuthService,
    private readonly timerService: TimerService,
    private readonly router: Router,
    private readonly toastService: ToastService,
  ) {
    this.usuario = this.authService.getUsuario();
  }

  ngOnInit(): void {
    this.cargarTimerActivo();

    setInterval(() => {
      this.cargarTimerActivo();
    }, 3000);
  }

  ngOnDestroy(): void {
    this.detenerCronometroVisual();
  }

  cargarTimerActivo(): void {
    this.timerService.obtenerTimerActivo().subscribe({
      next: (timer) => {
        this.timerActivo = timer;
        this.iniciarCronometroVisual();
      },
      error: () => {
        this.timerActivo = null;
        this.detenerCronometroVisual();
        this.tiempoActual = '00:00:00';
      },
    });
  }

  iniciarCronometroVisual(): void {
    this.detenerCronometroVisual();

    if (!this.timerActivo?.inicio) {
      this.tiempoActual = '00:00:00';
      return;
    }

    this.actualizarTiempoActual();

    this.intervaloTimer = setInterval(() => {
      this.actualizarTiempoActual();
    }, 1000);
  }

  toggleMenuUsuario(): void {
    this.menuUsuarioAbierto = !this.menuUsuarioAbierto;
  }

  cerrarMenuUsuario(): void {
    this.menuUsuarioAbierto = false;
  }

  actualizarTiempoActual(): void {
    if (!this.timerActivo?.inicio) {
      this.tiempoActual = '00:00:00';
      return;
    }

    const inicio = new Date(this.timerActivo.inicio).getTime();
    const ahora = new Date().getTime();
    const segundos = Math.max(0, Math.floor((ahora - inicio) / 1000));

    this.tiempoActual = this.formatearDuracion(segundos);
  }

  detenerCronometroVisual(): void {
    if (this.intervaloTimer) {
      clearInterval(this.intervaloTimer);
      this.intervaloTimer = null;
    }
  }

  detenerTimerGlobal(): void {
    this.timerService.detenerTimer().subscribe({
      next: (response) => {
        this.toastService.success(response.mensaje);
        this.timerActivo = null;
        this.detenerCronometroVisual();
        this.tiempoActual = '00:00:00';
      },
      error: () => {
        this.toastService.error('No se pudo detener el timer');
      },
    });
  }
  formatearDuracion(segundos: number): string {
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    const seg = segundos % 60;

    return `${horas.toString().padStart(2, '0')}:${minutos
      .toString()
      .padStart(2, '0')}:${seg.toString().padStart(2, '0')}`;
  }

  logout(): void {
    this.detenerCronometroVisual();
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  canSee(roles: string[]): boolean {
    return !!this.usuario && roles.includes(this.usuario.rol);
  }
}
