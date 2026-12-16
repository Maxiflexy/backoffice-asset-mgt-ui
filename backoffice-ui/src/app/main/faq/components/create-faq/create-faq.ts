import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';
import { MAT_DIALOG_DATA, MatDialog, MatDialogClose, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { CustomModalComponent } from '../../../../shared/components/custom-modal/custom-modal';
import { CommonModule } from '@angular/common';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { FAQStore } from '../../../../store/faq/faq.store';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import { FAQResponse } from '../../../../core/models/class/faq.model';
import { ProductStore } from '../../../../store/product/product.store';
import { PagedRequest } from '../../../../core/api/paged-request';
import { Product } from '../../../../core/models/class/product.model';

@Component({
  selector: 'app-create-faq',
  imports: [
    CustomModalComponent,
    CommonModule,
    ReactiveFormsModule,
    CustomInputComponent,
    CustomButtonComponent,
    MatDialogClose,
  ],
  templateUrl: './create-faq.html',
  styleUrl: './create-faq.scss',
})
export class CreateFaq extends BaseFormComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<CreateFaq>);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  public readonly faqStore = inject(FAQStore);
  private readonly dialogData = inject<{ faq: FAQResponse }>(MAT_DIALOG_DATA);
  private readonly productStore = inject(ProductStore);
  faq!: FAQResponse;
  isEdit: boolean = false;

  pageRequest = new PagedRequest();
  products = signal<Product[]>([]);

  constructor() {
    super();
    this.faq = this.dialogData?.faq;
    this.isEdit = !!this.faq?.id;
    this.buildForm();

    effect(() => {
      if (this.faqStore.createSuccess() || this.faqStore.updateSuccess()) {
        this.openSuccessDialog();
        this.faqStore.reset();
      }
    });

    effect(() => {
      if (this.productStore.success()) {
        this.products.set(this.productStore.response()?.content);
        this.productStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.productStore.getProducts(this.pageRequest);
  }

  proceed() {
    if (this.isEdit) {
      this.faqStore.updateFAQ({ ...this.form.value, faqId: this.faq.id });
    } else {
      this.faqStore.createFAQ(this.form.value);
    }
  }

  buildForm() {
    this.form = this.fb.group({
      productIds: [this.faq?.productIds ?? []],
      question: [this.faq?.question ?? '', Validators.required],
      answer: [this.faq?.answer ?? '', Validators.required],
    });
  }

  openSuccessDialog() {
    this.dialogRef.close();
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent',
        description: `You have successfully sent a request to ${this.isEdit ? 'update' : 'create'} an FAQ.`,
        icon: SNACKBAR_ICON.MESSAGE,
        btnText: 'Okay, got it',
        callback: () => {
          this.dialog.closeAll();
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      width: '342px',
    });
  }
}
