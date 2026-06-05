import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ProyectoService } from '../../core/services/proyecto.service';
import { TareaService } from '../../core/services/tarea.service';
import { ToastService } from '../../core/services/toast.service';

import { Project } from '../../shared/models/project.model';
import { Task } from '../../shared/models/task.model';
import { ConfirmService } from '../../core/services/confirm.service';
@Component({
  selector: 'app-tareas',
  imports: [CommonModule, FormsModule],
  templateUrl: './tareas.html',
  styleUrl: './tareas.css',
})
export class Tareas implements OnInit {
  private readonly tareaService = inject(TareaService);
  private readonly proyectoService = inject(ProyectoService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);

  tareas: Task[] = [];
  proyectos: Project[] = [];
  filtro = '';

  loading = true;
  mostrarFormulario = false;
  modoEdicion = false;
  tareaEditandoId = 0;

  nuevaTarea: Task = {
    id: 0,
    proyecto_id: 0,
    nombre: '',
    archivado: false,
    created_at: '',
  };

  ngOnInit(): void {
    this.cargarTareas();
    this.cargarProyectos();
  }

  get tareasFiltradas(): Task[] {
    const texto = this.filtro.trim().toLowerCase();

    if (!texto) {
      return this.tareas;
    }

    return this.tareas.filter((tarea) => {
      const proyecto = this.obtenerProyecto(tarea).toLowerCase();
      const archivado = tarea.archivado ? 'sí si archivado' : 'no activo';

      return (
        tarea.id.toString().includes(texto) ||
        tarea.nombre.toLowerCase().includes(texto) ||
        proyecto.includes(texto) ||
        archivado.includes(texto) ||
        tarea.created_at.toLowerCase().includes(texto)
      );
    });
  }

  cargarTareas(): void {
    this.loading = true;

    this.tareaService.listarTareas().subscribe({
      next: (tareas) => {
        this.tareas = tareas;
        this.loading = false;
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudieron cargar las tareas',
        );
        this.loading = false;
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
        this.toastService.error('No se pudieron cargar los proyectos');
      },
    });
  }

  guardarTarea(): void {
    this.modoEdicion ? this.actualizarTarea() : this.crearTarea();
  }

  crearTarea(): void {
    this.tareaService.crearTarea(this.nuevaTarea).subscribe({
      next: (response) => {
        this.toastService.success(response.mensaje);
        this.mostrarFormulario = false;
        this.limpiarFormulario();
        this.cargarTareas();
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudo crear la tarea',
        );
      },
    });
  }

  actualizarTarea(): void {
    this.tareaService
      .actualizarTarea(this.tareaEditandoId, this.nuevaTarea)
      .subscribe({
        next: (response) => {
          this.toastService.success(response.mensaje);
          this.mostrarFormulario = false;
          this.limpiarFormulario();
          this.cargarTareas();
        },
        error: (error) => {
          this.toastService.error(
            error.error?.error || 'No se pudo actualizar la tarea',
          );
        },
      });
  }

  editarTarea(tarea: Task): void {
    this.modoEdicion = true;
    this.mostrarFormulario = true;
    this.tareaEditandoId = tarea.id;

    this.nuevaTarea = { ...tarea };
  }

  eliminarTarea(id: number): void {
    this.confirmService
      .confirm({
        title: 'Archivar tarea',
        message:
          '¿Seguro que deseas archivar esta tarea? No aparecerá como tarea activa.',
        confirmText: 'Archivar',
        cancelText: 'Cancelar',
        type: 'warning',
      })
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }

        this.tareaService.eliminarTarea(id).subscribe({
          next: (response) => {
            this.toastService.success(response.mensaje);
            this.cargarTareas();
          },
          error: (error) => {
            this.toastService.error(
              error.error?.error || 'No se pudo archivar la tarea',
            );
          },
        });
      });
  }

  obtenerProyecto(tarea: Task): string {
    const proyecto = this.proyectos.find(
      (item) => item.id === tarea.proyecto_id,
    );

    return proyecto
      ? `ID: ${proyecto.id} - ${proyecto.nombre}`
      : `ID: ${tarea.proyecto_id}`;
  }

  limpiarFormulario(): void {
    this.modoEdicion = false;
    this.tareaEditandoId = 0;

    this.nuevaTarea = {
      id: 0,
      proyecto_id: 0,
      nombre: '',
      archivado: false,
      created_at: '',
    };
  }
}
