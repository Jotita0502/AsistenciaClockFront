import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';

import { ConfirmService } from '../../../core/services/confirm.service';

@Component({
  selector: 'app-confirm-modal',
  imports: [CommonModule],
  templateUrl: './confirm-modal.html',
  styleUrl: './confirm-modal.css',
})
export class ConfirmModal {
  readonly confirmService = inject(ConfirmService);
}
