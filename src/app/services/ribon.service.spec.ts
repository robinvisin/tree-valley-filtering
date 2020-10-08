import { TestBed } from '@angular/core/testing';

import { RibonService } from './ribon.service';

describe('RibonService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: RibonService = TestBed.get(RibonService);
    expect(service).toBeTruthy();
  });
});
