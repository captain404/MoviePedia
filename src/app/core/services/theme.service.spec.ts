import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset['theme'];
  });

  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset['theme'];
  });

  it('defaults to dark mode and toggles to light mode', () => {
    const service = TestBed.inject(ThemeService);

    expect(service.colorScheme()).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');

    service.toggle();

    expect(service.colorScheme()).toBe('light');
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(localStorage.getItem('moviepedia.colorScheme.v1')).toBe('light');

    service.toggle();
    expect(service.colorScheme()).toBe('dark');
  });
});
