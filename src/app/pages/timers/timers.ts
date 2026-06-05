import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import {
  StartTimerRequest,
  TimerService,
} from '../../core/services/timer.service';
import { ProyectoService } from '../../core/services/proyecto.service';
import { TareaService } from '../../core/services/tarea.service';
import { ToastService } from '../../core/services/toast.service';
import { WorkspaceService } from '../../core/services/workspace.service';

import { Project } from '../../shared/models/project.model';
import { Task } from '../../shared/models/task.model';
import { Timer } from '../../shared/models/timer.model';
import { Workspace } from '../../shared/models/workspace.model';
import { ConfirmService } from '../../core/services/confirm.service';
@Component({
  selector: 'app-timers',
  imports: [CommonModule, FormsModule],
  templateUrl: './timers.html',
  styleUrl: './timers.css',
})
export class Timers implements OnInit, OnDestroy {
  private readonly timerService = inject(TimerService);
  private readonly workspaceService = inject(WorkspaceService);
  private readonly proyectoService = inject(ProyectoService);
  private readonly tareaService = inject(TareaService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);
  private timerSubscription?: Subscription;
  timerActivo: Timer | null = null;
  historial: Timer[] = [];

  workspaces: Workspace[] = [];
  proyectos: Project[] = [];
  tareas: Task[] = [];

  filtro = '';
  loading = false;
  tiempoActual = '00:00:00';
  intervaloTimer: ReturnType<typeof setInterval> | null = null;

  nuevoTimer: StartTimerRequest = {
    workspace_id: 0,
    proyecto_id: 0,
    tarea_id: null,
    descripcion: '',
    billable: false,
  };

  ngOnInit(): void {
    this.cargarWorkspaces();
    this.cargarProyectos();
    this.cargarTareas();
    this.cargarTimerActivo();
    this.cargarHistorial();

    this.timerSubscription = this.timerService.timerChanged$.subscribe(() => {
      this.cargarTimerActivo();
      this.cargarHistorial();
    });
  }

  ngOnDestroy(): void {
    this.detenerCronometroVisual();
    this.timerSubscription?.unsubscribe();
  }

  get historialFiltrado(): Timer[] {
    const texto = this.filtro.trim().toLowerCase();

    if (!texto) {
      return this.historial;
    }

    return this.historial.filter((timer) => {
      const proyecto = this.obtenerProyecto(timer.proyecto_id).toLowerCase();
      const tarea = this.obtenerTarea(timer.tarea_id).toLowerCase();
      const duracion = this.formatearDuracion(timer.duracion_seg).toLowerCase();
      const estado = timer.fin ? 'finalizado terminado' : 'activo running';

      return (
        timer.id.toString().includes(texto) ||
        proyecto.includes(texto) ||
        tarea.includes(texto) ||
        timer.descripcion.toLowerCase().includes(texto) ||
        duracion.includes(texto) ||
        estado.includes(texto)
      );
    });
  }

  cargarWorkspaces(): void {
    this.workspaceService.listarWorkspaces().subscribe({
      next: (workspaces) => {
        this.workspaces = workspaces.sort((a, b) =>
          a.nombre.localeCompare(b.nombre),
        );

        if (this.workspaces.length > 0 && this.nuevoTimer.workspace_id === 0) {
          this.nuevoTimer.workspace_id = this.workspaces[0].id;
        }
      },
      error: () => {
        this.workspaces = [];
      },
    });
  }

  cargarProyectos(): void {
    this.proyectoService.listarProyectos().subscribe({
      next: (proyectos) => {
        this.proyectos = proyectos.sort((a, b) =>
          a.nombre.localeCompare(b.nombre),
        );
      },
      error: () => {
        this.proyectos = [];
      },
    });
  }

  cargarTareas(): void {
    this.tareaService.listarTareas().subscribe({
      next: (tareas) => {
        this.tareas = tareas.sort((a, b) => a.nombre.localeCompare(b.nombre));
      },
      error: () => {
        this.tareas = [];
      },
    });
  }

  get proyectosFiltrados(): Project[] {
    return this.proyectos.filter(
      (proyecto) => proyecto.workspace_id === this.nuevoTimer.workspace_id,
    );
  }

  get tareasFiltradas(): Task[] {
    return this.tareas.filter(
      (tarea) => tarea.proyecto_id === this.nuevoTimer.proyecto_id,
    );
  }

  cambiarWorkspace(): void {
    this.nuevoTimer.proyecto_id = 0;
    this.nuevoTimer.tarea_id = null;
  }

  cambiarProyecto(): void {
    this.nuevoTimer.tarea_id = null;
  }

  iniciarTimer(): void {
    if (this.nuevoTimer.workspace_id <= 0) {
      this.toastService.error('Seleccione un workspace');
      return;
    }

    if (this.nuevoTimer.proyecto_id <= 0) {
      this.toastService.error('Seleccione un proyecto');
      return;
    }

    if (!this.nuevoTimer.descripcion.trim()) {
      this.toastService.error('La descripción es obligatoria');
      return;
    }

    this.loading = true;

    this.timerService.iniciarTimer(this.nuevoTimer).subscribe({
      next: (response) => {
        this.toastService.success(response.mensaje);
        this.loading = false;

        this.nuevoTimer.descripcion = '';
        this.nuevoTimer.tarea_id = null;

        this.cargarTimerActivo();
        this.cargarHistorial();
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudo iniciar el timer',
        );
        this.loading = false;
      },
    });
  }

  detenerTimer(): void {
    this.confirmService
      .confirm({
        title: 'Detener timer',
        message: '¿Seguro que deseas detener el timer actual?',
        confirmText: 'Detener',
        cancelText: 'Cancelar',
        type: 'warning',
      })
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }

        this.loading = true;

        this.timerService.detenerTimer().subscribe({
          next: (response) => {
            this.toastService.success(response.mensaje);
            this.loading = false;
            this.timerActivo = null;
            this.detenerCronometroVisual();
            this.tiempoActual = '00:00:00';
            this.cargarHistorial();
          },
          error: (error) => {
            this.toastService.error(
              error.error?.error || 'No se pudo detener el timer',
            );
            this.loading = false;
          },
        });
      });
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

  cargarHistorial(): void {
    this.timerService.obtenerHistorial().subscribe({
      next: (historial) => {
        this.historial = historial;
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudo cargar el historial',
        );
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

  obtenerWorkspace(id: number): string {
    const workspace = this.workspaces.find((item) => item.id === id);
    return workspace
      ? `ID: ${workspace.id} - ${workspace.nombre}`
      : `ID: ${id}`;
  }

  obtenerProyecto(id: number | null): string {
    if (!id) return '-';

    const proyecto = this.proyectos.find((item) => item.id === id);
    return proyecto ? `ID: ${proyecto.id} - ${proyecto.nombre}` : `ID: ${id}`;
  }

  obtenerTarea(id: number | null): string {
    if (!id) return '-';

    const tarea = this.tareas.find((item) => item.id === id);
    return tarea ? `ID: ${tarea.id} - ${tarea.nombre}` : `ID: ${id}`;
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
