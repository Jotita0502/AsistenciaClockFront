import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toastService = inject(ToastService);

  const rolesPermitidos = route.data?.['roles'] as string[];

  const rolUsuario = authService.getRol();

  if (!rolUsuario) {
    router.navigate(['/login']);
    return false;
  }

  if (rolesPermitidos.includes(rolUsuario)) {
    return true;
  }

  toastService.error('No tienes permiso para acceder a esta ruta');
  router.navigate(['/dashboard']);
  return false;
};
