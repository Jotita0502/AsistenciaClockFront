import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Subscription } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { WorkspaceService } from '../../core/services/workspace.service';
import { ProyectoService } from '../../core/services/proyecto.service';
import { TareaService } from '../../core/services/tarea.service';
import { TimerService } from '../../core/services/timer.service';

import { User } from '../../shared/models/user.model';
import { Timer } from '../../shared/models/timer.model';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly workspaceService = inject(WorkspaceService);
  private readonly proyectoService = inject(ProyectoService);
  private readonly tareaService = inject(TareaService);
  private readonly timerService = inject(TimerService);

  usuario: User | null = null;
  private timerSubscription?: Subscription;

  totalUsuarios = 0;
  totalWorkspaces = 0;
  totalProyectos = 0;
  totalProyectosArchivados = 0;
  totalTareas = 0;
  totalTimers = 0;

  timerActivo: Timer | null = null;

  tiempoTotal = '00:00:00';
  tiempoFacturable = '00:00:00';
  tiempoNoFacturable = '00:00:00';

  ultimosTimers: Timer[] = [];

  ngOnInit(): void {
    this.usuario = this.authService.getUsuario();
    this.cargarMetricas();

    this.timerSubscription = this.timerService.timerChanged$.subscribe(() => {
      this.cargarMetricas();
    });
  }

  ngOnDestroy(): void {
    this.timerSubscription?.unsubscribe();
  }

  cargarMetricas(): void {
    this.usuarioService.listarUsuarios().subscribe({
      next: (usuarios) => (this.totalUsuarios = usuarios.length),
      error: () => (this.totalUsuarios = 0),
    });

    this.workspaceService.listarWorkspaces().subscribe({
      next: (workspaces) => (this.totalWorkspaces = workspaces.length),
      error: () => (this.totalWorkspaces = 0),
    });

    this.proyectoService.listarProyectos().subscribe({
      next: (proyectos) => (this.totalProyectos = proyectos.length),
      error: () => (this.totalProyectos = 0),
    });

    this.proyectoService.listarProyectosArchivados().subscribe({
      next: (proyectos) => (this.totalProyectosArchivados = proyectos.length),
      error: () => (this.totalProyectosArchivados = 0),
    });

    this.tareaService.listarTareas().subscribe({
      next: (tareas) => (this.totalTareas = tareas.length),
      error: () => (this.totalTareas = 0),
    });

    this.timerService.obtenerTimerActivo().subscribe({
      next: (timer) => (this.timerActivo = timer),
      error: () => (this.timerActivo = null),
    });

    this.timerService.obtenerHistorial().subscribe({
      next: (timers) => {
        this.totalTimers = timers.length;
        this.ultimosTimers = timers.slice(0, 5);

        const totalSegundos = timers.reduce(
          (acumulado, timer) => acumulado + (timer.duracion_seg ?? 0),
          0,
        );

        const totalFacturable = timers
          .filter((timer) => timer.billable)
          .reduce(
            (acumulado, timer) => acumulado + (timer.duracion_seg ?? 0),
            0,
          );

        const totalNoFacturable = timers
          .filter((timer) => !timer.billable)
          .reduce(
            (acumulado, timer) => acumulado + (timer.duracion_seg ?? 0),
            0,
          );

        this.tiempoTotal = this.formatearDuracion(totalSegundos);
        this.tiempoFacturable = this.formatearDuracion(totalFacturable);
        this.tiempoNoFacturable = this.formatearDuracion(totalNoFacturable);
      },
      error: () => {
        this.totalTimers = 0;
        this.ultimosTimers = [];
        this.tiempoTotal = '00:00:00';
        this.tiempoFacturable = '00:00:00';
        this.tiempoNoFacturable = '00:00:00';
      },
    });
  }

  formatearDuracion(segundos: number | null): string {
    const total = segundos ?? 0;

    const horas = Math.floor(total / 3600);
    const minutos = Math.floor((total % 3600) / 60);
    const seg = total % 60;

    return `${horas.toString().padStart(2, '0')}:${minutos
      .toString()
      .padStart(2, '0')}:${seg.toString().padStart(2, '0')}`;
  }
}
