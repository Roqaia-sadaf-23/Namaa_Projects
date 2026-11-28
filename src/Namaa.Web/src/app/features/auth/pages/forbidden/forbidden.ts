import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../../core/i18n/language.service';

@Component({
  selector: 'app-forbidden', standalone: true, imports: [RouterLink], templateUrl: './forbidden.html',
  styleUrl: './forbidden.scss', changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Forbidden {
  protected readonly language = inject(LanguageService);
}
