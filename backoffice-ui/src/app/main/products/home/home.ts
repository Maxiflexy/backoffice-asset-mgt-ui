import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { ITab, TabWizardComponent } from '../../../shared/components/tab-wizard/tab-wizard';
import { OnboardingTour } from '../../../shared/components/onboarding-tour/onboarding-tour';
import { LocalStorageService } from '../../../shared/services/local-storage.service';
import { SelectClassModal } from '../components/select-class-modal/select-class-modal';
import { SecurityService } from '../../../shared/services/security.service';
import { PERMISSIONS } from '../../../core/constants/permissions.constant';
import { FeatureDisplayDirective } from '../../../shared/directives/feature-display.directive';

const PRODUCTS_TOUR_SEEN_KEY = 'products_tour_seen';

@Component({
  selector: 'app-home',
  imports: [CustomButtonComponent, TabWizardComponent, RouterOutlet, FeatureDisplayDirective],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly localStorage = inject(LocalStorageService);
  private readonly securityService = inject(SecurityService);

  readonly permissions = PERMISSIONS;

  tabs: ITab[] = [
    {
      name: 'Products',
      route: 'products-list',
      show: this.securityService.hasAtLeastOnePermission([
        PERMISSIONS.VIEW_PRODUCTS,
        PERMISSIONS.MANAGE_PRODUCTS,
      ]),
    },
    {
      name: 'Product categories',
      route: 'product-categories',
      show: this.securityService.hasAtLeastOnePermission([
        PERMISSIONS.INITIATE_CREATE_PRODUCT_CATEGORY,
        PERMISSIONS.INITIATE_UPDATE_PRODUCT_CATEGORY,
      ]),
    },
  ];

  ngOnInit(): void {
    if (!this.localStorage.get(PRODUCTS_TOUR_SEEN_KEY)) {
      this.openOnboardingTour();
    }
  }

  get activeSegment(): string {
    const segments = this.router.url.split('/').filter(Boolean);
    return segments[segments.length - 1] || '';
  }

  createProduct() {
    this.router.navigate(['/app/products/product-details/create']);
  }

  createCategory() {
    const dialogRef = this.dialog.open(SelectClassModal, {
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });

    dialogRef.afterClosed().subscribe((categoryClass: string | undefined) => {
      if (categoryClass) {
        this.router.navigate(['/app/products/category-details/create'], {
          queryParams: { class: categoryClass },
        });
      }
    });
  }

  private openOnboardingTour() {
    const dialogRef = this.dialog.open(OnboardingTour, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '545px',
      data: {
        steps: [
          {
            title: 'Locked fields are read-only.',
            description:
              'Fields with the Lock icon have read-only values set at Category level. Some product-level fields also become read-only after a product is created.',
          },
          {
            title: 'Create products faster with templates.',
            description:
              'You can use existing products as templates when creating a new product. Just makes the process faster.👌⚡',
          },
        ],
      },
    });

    dialogRef.afterClosed().subscribe(() => {
      this.localStorage.save(PRODUCTS_TOUR_SEEN_KEY, 'true');
    });
  }
}
