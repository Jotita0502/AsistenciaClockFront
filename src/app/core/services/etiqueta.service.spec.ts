import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { EtiquetaService } from './etiqueta.service';

describe('EtiquetaService', () => {
  let service: EtiquetaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(EtiquetaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
