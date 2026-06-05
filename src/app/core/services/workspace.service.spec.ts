import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { WorkspaceService } from './workspace.service';

describe('Workspace', () => {
  let service: WorkspaceService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(WorkspaceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
