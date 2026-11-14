import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslationKey } from '../../../../core/i18n/translations';
import { FeaturePlaceholderComponent } from '../../../../shared/components/feature-placeholder/feature-placeholder';

@Component({
  selector: 'app-human-resources-placeholder',
  standalone: true,
  imports: [FeaturePlaceholderComponent],
  template: `
    <app-feature-placeholder
      sectionId="human-resources"
      titleKey="page.hr.title"
      descriptionKey="page.hr.description"
      [scopeKeys]="scopeKeys"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HumanResourcesPlaceholder {
  protected readonly scopeKeys: readonly TranslationKey[] = [
    'scope.hr.employees',
    'scope.hr.attendance',
    'scope.hr.services',
  ];
}
