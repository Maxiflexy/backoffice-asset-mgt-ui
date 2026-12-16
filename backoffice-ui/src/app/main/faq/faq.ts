import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { FaqDetails } from './components/faq-details/faq-details';
import { CreateFaq } from './components/create-faq/create-faq';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../shared/components/custom-empty-state/custom-empty-state.component';
import { FilterHeaderComponent } from '../../shared/components/filter-header/filter-header';
import { PaginationComponent } from '../../shared/ui-elements/pagination/pagination.component';
import { FAQStore } from '../../store/faq/faq.store';
import { DataService } from '../../shared/services/data.service';
import { ConfirmationModal } from '../../shared/components/confirmation-modal/confirmation-modal';
import { SuccessModal } from '../../shared/components/success-modal/success-modal';
import { SNACKBAR_ICON } from '../../core/constants/snackbar.constant';
import { FAQResponse } from '../../core/models/class/faq.model';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { MatMenuModule } from '@angular/material/menu';
import { FeatureDisplayDirective } from '../../shared/directives/feature-display.directive';
import { PERMISSIONS } from '../../core/constants/permissions.constant';

@Component({
  selector: 'app-faq',
  imports: [
    CustomButtonComponent,
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    MatMenuModule,
    FeatureDisplayDirective,
    FilterHeaderComponent,
    PaginationComponent,
    CustomEmptyStateComponent,
  ],
  templateUrl: './faq.html',
  styleUrl: './faq.scss',
})
export class Faq implements OnInit {
  private readonly dialog = inject(MatDialog);
  public readonly faqStore = inject(FAQStore);
  private readonly dataService = inject(DataService);

  emptyState!: EmptyStateModel;
  permissions = PERMISSIONS;

  faqs = signal<FAQResponse[]>([]);

  // The FAQ endpoint returns every FAQ in one go - search and paging are local.
  readonly pageSize = 9;
  searchTerm = signal('');
  page = signal(0);
  readonly filteredFaqs = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) {
      return this.faqs();
    }
    return this.faqs().filter((faq) =>
      `${faq.question} ${faq.answer}`.toLowerCase().includes(term),
    );
  });
  readonly pagedFaqs = computed(() =>
    this.filteredFaqs().slice(this.page() * this.pageSize, (this.page() + 1) * this.pageSize),
  );
  readonly totalPages = computed(() => Math.ceil(this.filteredFaqs().length / this.pageSize));
  readonly rangeStart = computed(() =>
    this.filteredFaqs().length ? this.page() * this.pageSize + 1 : 0,
  );
  readonly rangeEnd = computed(() => this.page() * this.pageSize + this.pagedFaqs().length);

  constructor() {
    effect(() => {
      if (this.faqStore.success()) {
        this.faqs.set(this.faqStore.response() || []);
        // Stay on a valid page after a delete/refresh shrinks the list.
        if (this.page() > 0 && this.page() >= this.totalPages()) {
          this.page.set(Math.max(0, this.totalPages() - 1));
        }
        this.faqStore.reset();
      }
    });

    effect(() => {
      if (this.faqStore.deleteSuccess()) {
        this.openSuccessDialog(
          'Request sent for approval',
          `You have successfully sent a request to delete this FAQ. It’s awaiting approval.`,
        );
        this.dataService.sendData({ loading: false });
        this.faqStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.getAllData();
  }

  getAllData() {
    this.setEmptyStateData();
    this.faqStore.getFaq();
  }

  setEmptyStateData() {
    this.emptyState = {
      title: 'It looks pretty empty here... ',
      subtitle: 'There are no FAQ yet. They’d appear here.',
    };
  }

  handleSearch(term: string) {
    this.searchTerm.set(term || '');
    this.page.set(0);
  }

  pageChanged(page: number) {
    this.page.set(page);
  }

  viewFaqDetails(faq: FAQResponse) {
    this.dialog.open(FaqDetails, {
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      autoFocus: false,
      data: { faq },
    });
  }

  deleteFAQ(faqDetails: FAQResponse): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: {
        title: 'Delete FAQ?',
        description:
          'You’re about to delete this FAQ. This is a permanent action and cannot be reversed.',
        cancelBtnText: 'No, cancel',
        confirmBtnText: 'Yes, delete FAQ',
        callback: () => {
          this.faqStore.deleteFAQ(faqDetails.id);
          this.dataService.sendData({ loading: true });
        },
      },
    });
  }

  editFaq(faq: FAQResponse) {
    this.dialog.open(CreateFaq, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      data: { faq },
    });
  }

  openSuccessDialog(title: string, description: string) {
    this.dialog.open(SuccessModal, {
      data: {
        title,
        description,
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

  createFaq() {
    this.dialog.open(CreateFaq, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
    });
  }
}
