import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { ToastService } from '../../core/services/toast.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { WorkspaceService } from '../../core/services/workspace.service';

import { User } from '../../shared/models/user.model';
import { Workspace } from '../../shared/models/workspace.model';

@Component({
  selector: 'app-workspaces',
  imports: [CommonModule, FormsModule],
  templateUrl: './workspaces.html',
  styleUrl: './workspaces.css',
})
export class Workspaces implements OnInit {
  private readonly workspaceService = inject(WorkspaceService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);
  private readonly authService = inject(AuthService);

  workspaces: Workspace[] = [];
  usuarios: User[] = [];
  filtro = '';
  usuarioActual: User | null = null;

  loading = true;
  mostrarFormulario = false;
  modoEdicion = false;
  workspaceEditandoId = 0;

  nuevoWorkspace: Workspace = {
    id: 0,
    nombre: '',
    descripcion: '',
    owner_id: 0,
  };

  ngOnInit(): void {
    this.usuarioActual = this.authService.getUsuario();

    this.prepararOwnerInicial();
    this.cargarWorkspaces();
    this.cargarUsuarios();
  }

  get workspacesFiltrados(): Workspace[] {
    const texto = this.filtro.trim().toLowerCase();

    if (!texto) {
      return this.workspaces;
    }

    return this.workspaces.filter((workspace) => {
      const owner = this.obtenerOwner(workspace).toLowerCase();

      return (
        workspace.id.toString().includes(texto) ||
        workspace.nombre.toLowerCase().includes(texto) ||
        workspace.descripcion.toLowerCase().includes(texto) ||
        owner.includes(texto)
      );
    });
  }

  prepararOwnerInicial(): void {
    if (this.usuarioActual?.rol !== 'ADMIN') {
      this.nuevoWorkspace.owner_id = this.usuarioActual?.id ?? 0;
    }
  }

  cargarUsuarios(): void {
    if (this.usuarioActual?.rol !== 'ADMIN') {
      this.usuarios = this.usuarioActual ? [this.usuarioActual] : [];
      this.nuevoWorkspace.owner_id = this.usuarioActual?.id ?? 0;
      return;
    }

    this.usuarioService.listarUsuarios().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios.sort((a, b) =>
          a.nombre.localeCompare(b.nombre),
        );
      },
      error: () => {
        this.usuarios = [];
      },
    });
  }

  cargarWorkspaces(): void {
    this.loading = true;

    this.workspaceService.listarWorkspaces().subscribe({
      next: (workspaces) => {
        this.workspaces = workspaces;
        this.loading = false;
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudieron cargar los workspaces',
        );
        this.loading = false;
      },
    });
  }

  guardarWorkspace(): void {
    this.modoEdicion ? this.actualizarWorkspace() : this.crearWorkspace();
  }

  crearWorkspace(): void {
    if (this.usuarioActual?.rol !== 'ADMIN') {
      this.nuevoWorkspace.owner_id = this.usuarioActual?.id ?? 0;
    }

    this.workspaceService.crearWorkspace(this.nuevoWorkspace).subscribe({
      next: (response) => {
        this.toastService.success(response.mensaje);
        this.mostrarFormulario = false;
        this.limpiarFormulario();
        this.cargarWorkspaces();
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudo crear el workspace',
        );
      },
    });
  }

  actualizarWorkspace(): void {
    if (this.usuarioActual?.rol !== 'ADMIN') {
      this.nuevoWorkspace.owner_id = this.usuarioActual?.id ?? 0;
    }

    this.workspaceService
      .actualizarWorkspace(this.workspaceEditandoId, this.nuevoWorkspace)
      .subscribe({
        next: (response) => {
          this.toastService.success(response.mensaje);
          this.mostrarFormulario = false;
          this.limpiarFormulario();
          this.cargarWorkspaces();
        },
        error: (error) => {
          this.toastService.error(
            error.error?.error || 'No se pudo actualizar el workspace',
          );
        },
      });
  }

  editarWorkspace(workspace: Workspace): void {
    this.modoEdicion = true;
    this.mostrarFormulario = true;
    this.workspaceEditandoId = workspace.id;

    this.nuevoWorkspace = {
      id: workspace.id,
      nombre: workspace.nombre,
      descripcion: workspace.descripcion,
      owner_id:
        this.usuarioActual?.rol === 'ADMIN'
          ? workspace.owner_id
          : (this.usuarioActual?.id ?? workspace.owner_id),
    };
  }

  eliminarWorkspace(id: number): void {
    if (this.usuarioActual?.rol !== 'ADMIN') {
      this.toastService.error('Solo ADMIN puede eliminar workspaces');
      return;
    }

    this.confirmService
      .confirm({
        title: 'Eliminar workspace',
        message:
          '¿Seguro que deseas eliminar este workspace? Esta acción puede afectar proyectos relacionados.',
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        type: 'danger',
      })
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }

        this.workspaceService.eliminarWorkspace(id).subscribe({
          next: (response) => {
            this.toastService.success(response.mensaje);
            this.cargarWorkspaces();
          },
          error: (error) => {
            this.toastService.error(
              error.error?.error || 'No se pudo eliminar el workspace',
            );
          },
        });
      });
  }

  obtenerOwner(workspace: Workspace): string {
    const owner = this.usuarios.find(
      (usuario) => usuario.id === workspace.owner_id,
    );

    return owner
      ? `${owner.nombre} - ${owner.rol} (ID: ${owner.id})`
      : `ID: ${workspace.owner_id}`;
  }

  limpiarFormulario(): void {
    this.modoEdicion = false;
    this.workspaceEditandoId = 0;

    this.nuevoWorkspace = {
      id: 0,
      nombre: '',
      descripcion: '',
      owner_id:
        this.usuarioActual?.rol === 'ADMIN' ? 0 : (this.usuarioActual?.id ?? 0),
    };
  }
}
