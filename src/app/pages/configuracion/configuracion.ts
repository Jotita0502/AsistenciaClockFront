import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-configuracion',
  imports: [CommonModule, FormsModule],
  templateUrl: './configuracion.html',
  styleUrl: './configuracion.css',
})
export class Configuracion implements OnInit {
  private readonly toastService = inject(ToastService);

  tema = localStorage.getItem('tema') || 'profesional';
  tamanoFuente = localStorage.getItem('tamanoFuente') || 'normal';
  colorPrincipal = localStorage.getItem('colorPrincipal') || 'azul';

  ngOnInit(): void {
    this.aplicarConfiguracion();
  }

  guardarConfiguracion(): void {
    localStorage.setItem('tema', this.tema);
    localStorage.setItem('tamanoFuente', this.tamanoFuente);
    localStorage.setItem('colorPrincipal', this.colorPrincipal);

    this.aplicarConfiguracion();
    this.toastService.success('Configuración guardada correctamente');
  }

  aplicarConfiguracion(): void {
    document.body.classList.remove(
      'tema-claro',
      'tema-oscuro',
      'tema-profesional',
      'tema-compacto',
      'fuente-pequena',
      'fuente-normal',
      'fuente-grande',
      'color-azul',
      'color-verde',
      'color-morado',
      'color-rojo',
    );

    document.body.classList.add(`tema-${this.tema}`);
    document.body.classList.add(`fuente-${this.tamanoFuente}`);
    document.body.classList.add(`color-${this.colorPrincipal}`);
  }
}
