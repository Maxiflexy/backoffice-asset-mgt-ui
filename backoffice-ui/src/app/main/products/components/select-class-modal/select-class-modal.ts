import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { ProductService } from '../../../../shared/services/product.service';
import { SnackBarService } from '../../../../shared/services/snackbar.service';
import { StringHelper } from '../../../../core/helpers/strings-helper';
import { CodeLabelPipe } from '../../../../shared/pipes/code-label.pipe';

@Component({
  selector: 'app-select-class-modal',
  imports: [MatIconModule, CustomButtonComponent, CodeLabelPipe, CommonModule, NgxSkeletonLoaderModule],
  templateUrl: './select-class-modal.html',
  styleUrl: './select-class-modal.scss',
})
export class SelectClassModal implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<SelectClassModal>);
  private readonly snackBar = inject(SnackBarService);
  readonly productService = inject(ProductService);

  loading = signal(false);
  selectedClass = signal<string | null>(null);

  readonly classOptions = computed(() => this.productService.templates()?.categoryClassOptions ?? []);
  readonly selectedClassOptions = computed(() =>
    (this.productService.templates()?.categoryNameOptions ?? []).filter(
      (item) => this.selectedClass() === item.categoryClass,
    ),
  );

  ngOnInit(): void {
    if (this.productService.hasTemplate()) {
      return;
    }
    // Opened straight after a hard refresh (or after the first load failed):
    // fetch the template instead of showing an empty modal.
    this.loading.set(true);
    this.productService.ensureTemplate().subscribe({
      next: () => this.loading.set(false),
      error: (err: any) => {
        this.loading.set(false);
        this.snackBar.openSnackBar(
          StringHelper.toTitleCase(StringHelper.getErrorMessage(err)),
          'error-snackbar',
        );
      },
    });
  }

  select(categoryClass: string) {
    this.selectedClass.set(categoryClass);
  }

  close() {
    this.dialogRef.close();
  }

  continue() {
    if (this.selectedClass()) {
      this.dialogRef.close(this.selectedClass());
    }
  }
}
