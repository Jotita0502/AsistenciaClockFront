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
  selector: 'app-proyectos-archivados',
  imports: [CommonModule, FormsModule],
  templateUrl: './proyectos-archivados.html',
  styleUrl: './proyectos-archivados.css',
})
export class ProyectosArchivados implements OnInit {
  private readonly proyectoService = inject(ProyectoService);
  private readonly workspaceService = inject(WorkspaceService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);

  proyectos: Project[] = [];
  workspaces: Workspace[] = [];
  filtro = '';

  loading = true;

  ngOnInit(): void {
    this.cargarWorkspaces();
    this.cargarProyectosArchivados();
  }

  get proyectosFiltrados(): Project[] {
    const texto = this.filtro.trim().toLowerCase();

    if (!texto) {
      return this.proyectos;
    }

    return this.proyectos.filter((proyecto) => {
      const workspace = this.obtenerWorkspace(proyecto).toLowerCase();
      const facturable = proyecto.billable ? 'sí si facturable' : 'no';
      const estado = 'archivado';

      return (
        proyecto.id.toString().includes(texto) ||
        proyecto.nombre.toLowerCase().includes(texto) ||
        proyecto.color.toLowerCase().includes(texto) ||
        workspace.includes(texto) ||
        facturable.includes(texto) ||
        estado.includes(texto)
      );
    });
  }

  cargarWorkspaces(): void {
    this.workspaceService.listarWorkspaces().subscribe({
      next: (workspaces) => {
        this.workspaces = workspaces;
      },
      error: () => {
        this.workspaces = [];
        this.toastService.error('No se pudieron cargar los workspaces');
      },
    });
  }

  cargarProyectosArchivados(): void {
    this.loading = true;

    this.proyectoService.listarProyectosArchivados().subscribe({
      next: (proyectos) => {
        this.proyectos = proyectos;
        this.loading = false;
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error ||
            'No se pudieron cargar los proyectos archivados',
        );
        this.loading = false;
      },
    });
  }

  restaurarProyecto(id: number): void {
    this.confirmService
      .confirm({
        title: 'Restaurar proyecto',
        message:
          '¿Seguro que deseas restaurar este proyecto? Volverá a mostrarse como proyecto activo.',
        confirmText: 'Restaurar',
        cancelText: 'Cancelar',
        type: 'success',
      })
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }

        this.proyectoService.restaurarProyecto(id).subscribe({
          next: (response) => {
            this.toastService.success(response.mensaje);
            this.cargarProyectosArchivados();
          },
          error: (error) => {
            this.toastService.error(
              error.error?.error || 'No se pudo restaurar el proyecto',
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
}
