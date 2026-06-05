export interface Timer {
  id: number;
  usuario_id: number;
  workspace_id: number;
  proyecto_id: number | null;
  tarea_id: number | null;
  descripcion: string;
  inicio: string;
  fin?: string;
  duracion_seg: number;
  billable: boolean;
}
