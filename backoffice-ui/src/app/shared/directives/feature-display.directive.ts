import { Directive, ElementRef, Renderer2, effect, inject, input } from '@angular/core';

import { SecurityService } from '../services/security.service';

@Directive({
  selector: '[appFeatureDisplay]',
  standalone: true,
})
export class FeatureDisplayDirective {
  readonly features = input<string[]>([], {
    alias: 'featureDisplay',
  });

  readonly featureDisplayMode = input<'ANY' | 'ALL'>('ALL');
  readonly displayStyle = input<string>('block');

  private readonly securityService = inject(SecurityService);
  private readonly elRef = inject(ElementRef);
  private readonly renderer = inject(Renderer2);

  constructor() {
    effect(() => {
      const features = this.features();
      const mode = this.featureDisplayMode();
      const displayStyle = this.displayStyle();

      const hasPermission =
        mode === 'ANY'
          ? this.securityService.hasAtLeastOnePermission(features)
          : this.securityService.hasAllPermissions(features);

      if (hasPermission) {
        this.renderer.setStyle(this.elRef.nativeElement, 'display', displayStyle);
      } else {
        this.renderer.setStyle(
          this.elRef.nativeElement,
          'display',
          'none',
          1, // !important
        );
      }
    });
  }
}
