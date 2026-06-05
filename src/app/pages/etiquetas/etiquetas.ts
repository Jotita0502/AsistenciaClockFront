import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { EtiquetaService } from '../../core/services/etiqueta.service';
import { ToastService } from '../../core/services/toast.service';
import { WorkspaceService } from '../../core/services/workspace.service';

import { Tag } from '../../shared/models/tag.model';
import { Workspace } from '../../shared/models/workspace.model';
import { ConfirmService } from '../../core/services/confirm.service';
@Component({
  selector: 'app-etiquetas',
  imports: [CommonModule, FormsModule],
  templateUrl: './etiquetas.html',
  styleUrl: './etiquetas.css',
})
export class Etiquetas implements OnInit {
  private readonly etiquetaService = inject(EtiquetaService);
  private readonly workspaceService = inject(WorkspaceService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);

  etiquetas: Tag[] = [];
  workspaces: Workspace[] = [];
  filtro = '';

  loading = true;
  mostrarFormulario = false;
  modoEdicion = false;
  etiquetaEditandoId = 0;

  nuevaEtiqueta: Tag = {
    id: 0,
    workspace_id: 0,
    nombre: '',
    color: '#1D9E75',
  };

  ngOnInit(): void {
    this.cargarWorkspaces();
  }

  get etiquetasFiltradas(): Tag[] {
    const texto = this.filtro.trim().toLowerCase();

    if (!texto) {
      return this.etiquetas;
    }

    return this.etiquetas.filter((etiqueta) => {
      const workspace = this.obtenerWorkspace(etiqueta).toLowerCase();

      return (
        etiqueta.id.toString().includes(texto) ||
        etiqueta.nombre.toLowerCase().includes(texto) ||
        etiqueta.color.toLowerCase().includes(texto) ||
        workspace.includes(texto)
      );
    });
  }

  cargarWorkspaces(): void {
    this.workspaceService.listarWorkspaces().subscribe({
      next: (workspaces) => {
        this.workspaces = workspaces.sort((a, b) =>
          a.nombre.localeCompare(b.nombre),
        );

        if (this.workspaces.length > 0) {
          this.nuevaEtiqueta.workspace_id = this.workspaces[0].id;
          this.cargarEtiquetas();
        } else {
          this.loading = false;
        }
      },
      error: () => {
        this.workspaces = [];
        this.loading = false;
        this.toastService.error('No se pudieron cargar los workspaces');
      },
    });
  }

  cargarEtiquetas(): void {
    this.loading = true;

    if (this.nuevaEtiqueta.workspace_id <= 0) {
      this.etiquetas = [];
      this.loading = false;
      return;
    }

    this.etiquetaService
      .listarPorWorkspace(this.nuevaEtiqueta.workspace_id)
      .subscribe({
        next: (etiquetas) => {
          this.etiquetas = etiquetas;
          this.loading = false;
        },
        error: (error) => {
          this.toastService.error(
            error.error?.error || 'No se pudieron cargar las etiquetas',
          );
          this.loading = false;
        },
      });
  }

  guardarEtiqueta(): void {
    this.modoEdicion ? this.actualizarEtiqueta() : this.crearEtiqueta();
  }

  crearEtiqueta(): void {
    this.etiquetaService.crearEtiqueta(this.nuevaEtiqueta).subscribe({
      next: (response) => {
        this.toastService.success(response.mensaje);
        this.mostrarFormulario = false;
        this.limpiarFormulario(false);
        this.cargarEtiquetas();
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudo crear la etiqueta',
        );
      },
    });
  }

  actualizarEtiqueta(): void {
    this.etiquetaService
      .actualizarEtiqueta(this.etiquetaEditandoId, this.nuevaEtiqueta)
      .subscribe({
        next: (response) => {
          this.toastService.success(response.mensaje);
          this.mostrarFormulario = false;
          this.limpiarFormulario(false);
          this.cargarEtiquetas();
        },
        error: (error) => {
          this.toastService.error(
            error.error?.error || 'No se pudo actualizar la etiqueta',
          );
        },
      });
  }

  editarEtiqueta(etiqueta: Tag): void {
    this.modoEdicion = true;
    this.mostrarFormulario = true;
    this.etiquetaEditandoId = etiqueta.id;

    this.nuevaEtiqueta = { ...etiqueta };
  }

  eliminarEtiqueta(id: number): void {
    this.confirmService
      .confirm({
        title: 'Eliminar etiqueta',
        message:
          '¿Seguro que deseas eliminar esta etiqueta? Esta acción no se puede deshacer.',
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        type: 'danger',
      })
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }

        this.etiquetaService.eliminarEtiqueta(id).subscribe({
          next: (response) => {
            this.toastService.success(response.mensaje);
            this.cargarEtiquetas();
          },
          error: (error) => {
            this.toastService.error(
              error.error?.error || 'No se pudo eliminar la etiqueta',
            );
          },
        });
      });
  }

  cambiarWorkspace(): void {
    this.filtro = '';
    this.limpiarFormulario(false);
    this.cargarEtiquetas();
  }

  obtenerWorkspace(etiqueta: Tag): string {
    const workspace = this.workspaces.find(
      (item) => item.id === etiqueta.workspace_id,
    );

    return workspace
      ? `ID: ${workspace.id} - ${workspace.nombre}`
      : `ID: ${etiqueta.workspace_id}`;
  }

  limpiarFormulario(limpiarWorkspace = true): void {
    const workspaceIdActual = this.nuevaEtiqueta.workspace_id;

    this.modoEdicion = false;
    this.etiquetaEditandoId = 0;

    this.nuevaEtiqueta = {
      id: 0,
      workspace_id: limpiarWorkspace ? 0 : workspaceIdActual,
      nombre: '',
      color: '#1D9E75',
    };
  }
}
