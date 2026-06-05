import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProyectosArchivados } from './proyectos-archivados';

describe('ProyectosArchivados', () => {
  let component: ProyectosArchivados;
  let fixture: ComponentFixture<ProyectosArchivados>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProyectosArchivados]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProyectosArchivados);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
