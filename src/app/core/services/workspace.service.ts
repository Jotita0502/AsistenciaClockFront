import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Workspace } from '../../shared/models/workspace.model';

@Injectable({
  providedIn: 'root',
})
export class WorkspaceService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:4567';

  listarWorkspaces(): Observable<Workspace[]> {
    return this.http.get<Workspace[]>(`${this.apiUrl}/workspaces`);
  }

  crearWorkspace(workspace: Workspace): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(
      `${this.apiUrl}/workspaces`,
      workspace,
    );
  }

  actualizarWorkspace(
    id: number,
    workspace: Workspace,
  ): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(
      `${this.apiUrl}/workspaces/${id}`,
      workspace,
    );
  }

  eliminarWorkspace(id: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(
      `${this.apiUrl}/workspaces/${id}`,
    );
  }
}
