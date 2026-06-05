import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Task } from '../../shared/models/task.model';

@Injectable({
  providedIn: 'root',
})
export class TareaService {
  private readonly apiUrl = 'http://localhost:4567';

  constructor(private readonly http: HttpClient) {}

  listarTareas(): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.apiUrl}/tareas`);
  }

  crearTarea(tarea: Task): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${this.apiUrl}/tareas`, tarea);
  }

  actualizarTarea(id: number, tarea: Task): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(
      `${this.apiUrl}/tareas/${id}`,
      tarea,
    );
  }

  eliminarTarea(id: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.apiUrl}/tareas/${id}`);
  }
}
