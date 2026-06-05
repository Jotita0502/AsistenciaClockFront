import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export type ConfirmType = 'danger' | 'success' | 'warning' | 'info';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: ConfirmType;
}

@Injectable({
  providedIn: 'root',
})
export class ConfirmService {
  private responseSubject?: Subject<boolean>;

  visible = false;

  options: ConfirmOptions = {
    title: '',
    message: '',
    confirmText: 'Confirmar',
    cancelText: 'Cancelar',
    type: 'danger',
  };

  confirm(options: ConfirmOptions) {
    this.options = {
      confirmText: 'Confirmar',
      cancelText: 'Cancelar',
      type: 'danger',
      ...options,
    };

    this.visible = true;
    this.responseSubject = new Subject<boolean>();

    return this.responseSubject.asObservable();
  }

  accept(): void {
    this.visible = false;
    this.responseSubject?.next(true);
    this.responseSubject?.complete();
  }

  cancel(): void {
    this.visible = false;
    this.responseSubject?.next(false);
    this.responseSubject?.complete();
  }
}
