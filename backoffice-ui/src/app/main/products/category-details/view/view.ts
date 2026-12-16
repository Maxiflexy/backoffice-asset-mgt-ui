import { Component, effect, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AvatarModule } from 'ngx-avatars';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { ProductCategoryStore } from '../../../../store/product-category/product-category.store';
import {
  CATEGORY_CLASS_LABELS,
  ProductCategory,
  RETURN_MODEL_LABELS,
} from '../../../../core/models/class/product-category.model';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-view',
  imports: [
    CustomBackButtonComponent,
    CustomButtonComponent,
    AvatarModule,
    NgxSkeletonLoaderModule,
    MatIconModule,
  ],
  templateUrl: './view.html',
  styleUrl: './view.scss',
})
export class View implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  categoryStore = inject(ProductCategoryStore);
  category!: ProductCategory;

  readonly categoryClassLabels = CATEGORY_CLASS_LABELS;
  readonly returnModelLabels = RETURN_MODEL_LABELS;

  constructor() {
    effect(() => {
      if (this.categoryStore.success()) {
        this.category = this.categoryStore.response()?.data;
        this.categoryStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.categoryStore.getCategoryById(id);
      } else {
        this.goBack();
      }
    });
  }

  goBack() {
    this.router.navigate(['/app/products/home/product-categories']);
  }

  editCategory() {
    this.router.navigate(['/app/products/category-details/create'], {
      queryParams: { id: this.category.id },
    });
  }
}
