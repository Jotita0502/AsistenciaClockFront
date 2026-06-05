import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ProyectoService } from '../../core/services/proyecto.service';
import { ToastService } from '../../core/services/toast.service';
import { WorkspaceService } from '../../core/services/workspace.service';

import { Project } from '../../shared/models/project.model';
import { Workspace } from '../../shared/models/workspace.model';
import { ConfirmService } from '../../core/services/confirm.service';
@Component({
  selector: 'app-proyectos',
  imports: [CommonModule, FormsModule],
  templateUrl: './proyectos.html',
  styleUrl: './proyectos.css',
})
export class Proyectos implements OnInit {
  private readonly proyectoService = inject(ProyectoService);
  private readonly workspaceService = inject(WorkspaceService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);

  proyectos: Project[] = [];
  workspaces: Workspace[] = [];
  filtro = '';

  loading = true;
  mostrarFormulario = false;
  modoEdicion = false;
  proyectoEditandoId = 0;

  nuevoProyecto: Project = {
    id: 0,
    workspace_id: 0,
    nombre: '',
    color: '#FF5733',
    billable: true,
    archivado: false,
  };

  ngOnInit(): void {
    this.cargarProyectos();
    this.cargarWorkspaces();
  }

  get proyectosFiltrados(): Project[] {
    const texto = this.filtro.trim().toLowerCase();

    if (!texto) {
      return this.proyectos;
    }

    return this.proyectos.filter((proyecto) => {
      const workspace = this.obtenerWorkspace(proyecto).toLowerCase();
      const facturable = proyecto.billable ? 'sí si facturable' : 'no';
      const archivado = proyecto.archivado ? 'sí si archivado' : 'no activo';

      return (
        proyecto.id.toString().includes(texto) ||
        proyecto.nombre.toLowerCase().includes(texto) ||
        proyecto.color.toLowerCase().includes(texto) ||
        workspace.includes(texto) ||
        facturable.includes(texto) ||
        archivado.includes(texto)
      );
    });
  }

  cargarProyectos(): void {
    this.loading = true;

    this.proyectoService.listarProyectos().subscribe({
      next: (proyectos) => {
        this.proyectos = proyectos;
        this.loading = false;
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudieron cargar los proyectos',
        );
        this.loading = false;
      },
    });
  }

  cargarWorkspaces(): void {
    this.workspaceService.listarWorkspaces().subscribe({
      next: (workspaces) => {
        this.workspaces = workspaces.sort((a, b) =>
          a.nombre.localeCompare(b.nombre),
        );
      },
      error: () => {
        this.workspaces = [];
        this.toastService.error('No se pudieron cargar los workspaces');
      },
    });
  }

  guardarProyecto(): void {
    this.modoEdicion ? this.actualizarProyecto() : this.crearProyecto();
  }

  crearProyecto(): void {
    this.proyectoService.crearProyecto(this.nuevoProyecto).subscribe({
      next: (response) => {
        this.toastService.success(response.mensaje);
        this.mostrarFormulario = false;
        this.limpiarFormulario();
        this.cargarProyectos();
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudo crear el proyecto',
        );
      },
    });
  }

  actualizarProyecto(): void {
    this.proyectoService
      .actualizarProyecto(this.proyectoEditandoId, this.nuevoProyecto)
      .subscribe({
        next: (response) => {
          this.toastService.success(response.mensaje);
          this.mostrarFormulario = false;
          this.limpiarFormulario();
          this.cargarProyectos();
        },
        error: (error) => {
          this.toastService.error(
            error.error?.error || 'No se pudo actualizar el proyecto',
          );
        },
      });
  }

  editarProyecto(proyecto: Project): void {
    this.modoEdicion = true;
    this.mostrarFormulario = true;
    this.proyectoEditandoId = proyecto.id;

    this.nuevoProyecto = {
      id: proyecto.id,
      workspace_id: proyecto.workspace_id,
      nombre: proyecto.nombre,
      color: proyecto.color,
      billable: proyecto.billable,
      archivado: proyecto.archivado,
    };
  }

  eliminarProyecto(id: number): void {
    this.confirmService
      .confirm({
        title: 'Archivar proyecto',
        message:
          '¿Seguro que deseas archivar este proyecto? Luego podrás restaurarlo desde Archivados.',
        confirmText: 'Archivar',
        cancelText: 'Cancelar',
        type: 'warning',
      })
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }

        this.proyectoService.eliminarProyecto(id).subscribe({
          next: (response) => {
            this.toastService.success(response.mensaje);
            this.cargarProyectos();
          },
          error: (error) => {
            this.toastService.error(
              error.error?.error || 'No se pudo archivar el proyecto',
            );
          },
        });
      });
  }
  obtenerWorkspace(proyecto: Project): string {
    const workspace = this.workspaces.find(
      (item) => item.id === proyecto.workspace_id,
    );

    return workspace
      ? `ID: ${workspace.id} - ${workspace.nombre}`
      : `ID: ${proyecto.workspace_id}`;
  }

  limpiarFormulario(): void {
    this.modoEdicion = false;
    this.proyectoEditandoId = 0;

    this.nuevoProyecto = {
      id: 0,
      workspace_id: 0,
      nombre: '',
      color: '#FF5733',
      billable: true,
      archivado: false,
    };
  }
}
