import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { TimerService } from './timer.service';

describe('Timer', () => {
  let service: TimerService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(TimerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
