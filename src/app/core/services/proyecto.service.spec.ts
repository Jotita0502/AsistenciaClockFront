import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import { ProyectoService } from './proyecto.service';

describe('Proyecto', () => {
  let service: ProyectoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(ProyectoService);
  });
  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
