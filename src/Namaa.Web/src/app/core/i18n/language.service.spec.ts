import { TestBed } from '@angular/core/testing';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let service: LanguageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LanguageService);
    TestBed.tick();
  });

  it('should use Arabic as the default language', () => {
    expect(service.language()).toBe('ar');
    expect(service.direction()).toBe('rtl');
    expect(service.isRtl()).toBe(true);
  });

  it('should switch to English', () => {
    service.toggle();

    expect(service.language()).toBe('en');
    expect(service.direction()).toBe('ltr');
    expect(service.isRtl()).toBe(false);
  });

  it('should switch back to Arabic', () => {
    service.toggle();
    service.toggle();

    expect(service.language()).toBe('ar');
    expect(service.direction()).toBe('rtl');
  });

  it('should translate using the active dictionary', () => {
    expect(service.translate('nav.dashboard')).toBe('لوحة المعلومات');

    service.toggle();

    expect(service.translate('nav.dashboard')).toBe('Dashboard');
  });

  it('should update the document language and direction', () => {
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');

    service.toggle();
    TestBed.tick();

    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
  });
});
