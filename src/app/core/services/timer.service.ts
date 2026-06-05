import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, tap } from 'rxjs';

import { Timer } from '../../shared/models/timer.model';

export interface StartTimerRequest {
  workspace_id: number;
  proyecto_id: number;
  tarea_id?: number | null;
  descripcion: string;
  billable: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class TimerService {
  private readonly apiUrl = 'http://localhost:4567';

  private readonly timerChangedSubject = new Subject<void>();
  timerChanged$ = this.timerChangedSubject.asObservable();

  constructor(private readonly http: HttpClient) {}

  iniciarTimer(data: StartTimerRequest): Observable<{ mensaje: string }> {
    return this.http
      .post<{ mensaje: string }>(`${this.apiUrl}/timer/start`, data)
      .pipe(
        tap(() => {
          this.notificarCambioTimer();
        }),
      );
  }

  detenerTimer(): Observable<{ mensaje: string }> {
    return this.http
      .post<{ mensaje: string }>(`${this.apiUrl}/timer/stop`, {})
      .pipe(
        tap(() => {
          this.notificarCambioTimer();
        }),
      );
  }

  obtenerTimerActivo(): Observable<Timer> {
    return this.http.get<Timer>(`${this.apiUrl}/timer/active`);
  }

  obtenerHistorial(): Observable<Timer[]> {
    return this.http.get<Timer[]>(`${this.apiUrl}/timer/historial`);
  }

  notificarCambioTimer(): void {
    this.timerChangedSubject.next();
  }
}
