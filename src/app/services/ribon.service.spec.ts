import { TestBed } from '@angular/core/testing';

import { RibonService } from './ribon.service';

describe('RibonService', () => {
  let service: RibonService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RibonService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
