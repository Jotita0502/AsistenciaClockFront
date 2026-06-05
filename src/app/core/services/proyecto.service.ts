import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Project } from '../../shared/models/project.model';

@Injectable({
  providedIn: 'root',
})
export class ProyectoService {
  private readonly apiUrl = 'http://localhost:4567';

  constructor(private readonly http: HttpClient) {}

  listarProyectos(): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.apiUrl}/proyectos`);
  }
  listarProyectosArchivados(): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.apiUrl}/proyectos/archivados`);
  }
  crearProyecto(proyecto: Project): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(
      `${this.apiUrl}/proyectos`,
      proyecto,
    );
  }
  restaurarProyecto(id: number): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(
      `${this.apiUrl}/proyectos/${id}/restaurar`,
      {},
    );
  }
  actualizarProyecto(
    id: number,
    proyecto: Project,
  ): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(
      `${this.apiUrl}/proyectos/${id}`,
      proyecto,
    );
  }

  eliminarProyecto(id: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(
      `${this.apiUrl}/proyectos/${id}`,
    );
  }
}
