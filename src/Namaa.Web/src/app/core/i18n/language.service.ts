import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { AR, EN, TranslationKey } from './translations';

export type AppLanguage = 'ar' | 'en';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly current = signal<AppLanguage>('ar');

  readonly language = this.current.asReadonly();
  readonly direction = computed(() => (this.language() === 'ar' ? 'rtl' : 'ltr'));

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.language();
      this.document.documentElement.dir = this.direction();
    });
  }

  translate(key: TranslationKey): string {
    return (this.language() === 'ar' ? AR[key] : EN[key]) ?? key;
  }

  toggle(): void {
    this.current.update((language) => (language === 'ar' ? 'en' : 'ar'));
  }
}
