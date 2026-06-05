import { Routes } from '@angular/router';
import { Login } from './auth/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { Layout } from './shared/components/layout/layout';
import { Usuarios } from './pages/usuarios/usuarios';
import { Workspaces } from './pages/workspaces/workspaces';
import { Proyectos } from './pages/proyectos/proyectos';
import { Tareas } from './pages/tareas/tareas';
import { Etiquetas } from './pages/etiquetas/etiquetas';
import { Timers } from './pages/timers/timers';
import { Perfil } from './pages/perfil/perfil';
import { ProyectosArchivados } from './pages/proyectos-archivados/proyectos-archivados';
import { Configuracion } from './pages/configuracion/configuracion';
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  {
    path: 'login',
    component: Login,
  },

  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        component: Dashboard,
      },
      {
        path: 'admin',
        component: Dashboard,
        canActivate: [roleGuard],
        data: {
          roles: ['ADMIN'],
        },
      },
      {
        path: 'usuarios',
        component: Usuarios,
        canActivate: [roleGuard],
        data: {
          roles: ['ADMIN'],
        },
      },
      {
        path: 'workspaces',
        component: Workspaces,
        canActivate: [roleGuard],
        data: {
          roles: ['ADMIN', 'MANAGER'],
        },
      },
      {
        path: 'proyectos',
        component: Proyectos,
        canActivate: [roleGuard],
        data: {
          roles: ['ADMIN', 'MANAGER'],
        },
      },
      {
        path: 'tareas',
        component: Tareas,
        canActivate: [roleGuard],
        data: {
          roles: ['ADMIN', 'MANAGER'],
        },
      },
      {
        path: 'etiquetas',
        component: Etiquetas,
        canActivate: [roleGuard],
        data: {
          roles: ['ADMIN', 'MANAGER'],
        },
      },
      {
        path: 'timers',
        component: Timers,
      },
      {
        path: 'perfil',
        component: Perfil,
      },
      {
        path: 'proyectos-archivados',
        component: ProyectosArchivados,
        canActivate: [roleGuard],
        data: {
          roles: ['ADMIN', 'MANAGER'],
        },
      },
      {
        path: 'configuracion',
        component: Configuracion,
      },
    ],
  },

  {
    path: '**',
    redirectTo: 'login',
  },
];
