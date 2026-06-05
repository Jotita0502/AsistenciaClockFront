import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Tag } from '../../shared/models/tag.model';

@Injectable({
  providedIn: 'root',
})
export class EtiquetaService {
  private readonly apiUrl = 'http://localhost:4567';

  constructor(private readonly http: HttpClient) {}

  listarPorWorkspace(workspaceId: number): Observable<Tag[]> {
    return this.http.get<Tag[]>(
      `${this.apiUrl}/workspaces/${workspaceId}/tags`,
    );
  }

  crearEtiqueta(etiqueta: Tag): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${this.apiUrl}/tags`, etiqueta);
  }

  actualizarEtiqueta(
    id: number,
    etiqueta: Tag,
  ): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(
      `${this.apiUrl}/tags/${id}`,
      etiqueta,
    );
  }

  eliminarEtiqueta(id: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.apiUrl}/tags/${id}`);
  }
}
