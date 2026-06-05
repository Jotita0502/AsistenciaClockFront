import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ConfirmService } from '../../core/services/confirm.service';
import { ToastService } from '../../core/services/toast.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { User } from '../../shared/models/user.model';

@Component({
  selector: 'app-usuarios',
  imports: [CommonModule, FormsModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css',
})
export class Usuarios implements OnInit {
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);

  usuarios: User[] = [];
  filtro = '';
  loading = true;

  mostrarFormulario = false;
  modoEdicion = false;
  usuarioEditandoId = 0;

  nuevoUsuario: User = {
    id: 0,
    nombre: '',
    correo: '',
    password: '',
    rol: 'EMPLEADO',
  };

  constructor(private readonly usuarioService: UsuarioService) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  get usuariosFiltrados(): User[] {
    const texto = this.filtro.trim().toLowerCase();

    if (!texto) {
      return this.usuarios;
    }

    return this.usuarios.filter((usuario) => {
      return (
        usuario.nombre.toLowerCase().includes(texto) ||
        usuario.correo.toLowerCase().includes(texto) ||
        usuario.rol.toLowerCase().includes(texto) ||
        usuario.id.toString().includes(texto)
      );
    });
  }

  cargarUsuarios(): void {
    this.loading = true;

    this.usuarioService.listarUsuarios().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
        this.loading = false;
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudieron cargar los usuarios',
        );
        this.loading = false;
      },
    });
  }

  crearUsuario(): void {
    this.usuarioService.crearUsuario(this.nuevoUsuario).subscribe({
      next: (response) => {
        this.toastService.success(response.mensaje);
        this.mostrarFormulario = false;
        this.limpiarFormulario();
        this.cargarUsuarios();
      },
      error: (error) => {
        this.toastService.error(
          error.error?.error || 'No se pudo crear el usuario',
        );
      },
    });
  }

  actualizarUsuario(): void {
    this.usuarioService
      .actualizarUsuario(this.usuarioEditandoId, this.nuevoUsuario)
      .subscribe({
        next: (response) => {
          this.toastService.success(response.mensaje);
          this.modoEdicion = false;
          this.mostrarFormulario = false;
          this.limpiarFormulario();
          this.cargarUsuarios();
        },
        error: (error) => {
          this.toastService.error(
            error.error?.error || 'No se pudo actualizar el usuario',
          );
        },
      });
  }

  eliminarUsuario(id: number): void {
    this.confirmService
      .confirm({
        title: 'Eliminar usuario',
        message:
          '¿Seguro que deseas eliminar este usuario? Esta acción no se puede deshacer.',
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        type: 'danger',
      })
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }

        this.usuarioService.eliminarUsuario(id).subscribe({
          next: (response) => {
            this.toastService.success(response.mensaje);
            this.cargarUsuarios();
          },
          error: (error) => {
            this.toastService.error(
              error.error?.error || 'No se pudo eliminar el usuario',
            );
          },
        });
      });
  }

  editarUsuario(usuario: User): void {
    this.modoEdicion = true;
    this.mostrarFormulario = true;
    this.usuarioEditandoId = usuario.id;

    this.nuevoUsuario = {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      password: '',
      rol: usuario.rol,
    };
  }

  limpiarFormulario(): void {
    this.modoEdicion = false;
    this.usuarioEditandoId = 0;

    this.nuevoUsuario = {
      id: 0,
      nombre: '',
      correo: '',
      password: '',
      rol: 'EMPLEADO',
    };
  }
}
