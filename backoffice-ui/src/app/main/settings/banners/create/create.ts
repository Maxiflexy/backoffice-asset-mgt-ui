import { Component, computed, effect, inject, OnInit, Signal, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { BannerTargetGroups } from '../components/target-groups/target-groups';
import { BannerStore } from '../../../../store/banner/banner.store';
import { SnackBarService } from '../../../../shared/services/snackbar.service';
import { SNACKBAR_CLASSE, SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import { CreateBannerRequest } from '../../../../core/models/class/banner.model';
import {
  BANNER_ASPECT_RATIO,
  getImageDimensions,
  isBannerAspectRatio,
} from '../../../../core/helpers/banner-image.helper';
import moment from 'moment';
import { CustomValidator } from '../../../../shared/ui-elements/validators/custom-validator';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg'];

@Component({
  selector: 'app-create-banner',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    CustomBackButtonComponent,
    CustomButtonComponent,
    CustomInputComponent,
    BannerTargetGroups,
  ],
  templateUrl: './create.html',
  styleUrl: './create.scss',
})
export class CreateBanner extends BaseFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(SnackBarService);

  readonly store = inject(BannerStore);

  readonly isEdit = signal(false);
  readonly bannerId = signal('');
  readonly breadcrumb = computed(() => [
    'Banner Management',
    this.isEdit() ? 'Edit Banner' : 'Create New Banner',
  ]);

  readonly isScheduled = signal(false);
  readonly selectedIds = signal<string[]>([]);

  readonly imageUrl = signal('');
  readonly fileName = signal('');
  readonly fileSize = signal('');
  readonly selectedFile = signal<File | null>(null);

  readonly mobileImageUrl = signal('');
  readonly mobileFileName = signal('');
  readonly mobileFileSize = signal('');
  readonly mobileFile = signal<File | null>(null);

  /** Validation message for an image that is not 3:1; the upload is held back. */
  readonly webRatioError = signal('');
  readonly mobileRatioError = signal('');

  /** Checked: the web image is also sent as the mobile image. */
  readonly useWebImageForMobile = signal(true);

  readonly userGroups = computed(() => this.store.userGroups());

  private prefilled = false;
  private formValue!: Signal<any>;
  private formStatus!: Signal<string>;

  readonly banner = computed(() => this.store.currentBanner());

  readonly dateRangeInvalid = computed(() => {
    if (!this.isScheduled()) {
      return false;
    }
    const { startDate, endDate } = this.formValue() as { startDate: string; endDate: string };
    return (
      !!startDate &&
      !!endDate &&
      moment(endDate, 'YYYY-MM-DD').isBefore(moment(startDate, 'YYYY-MM-DD'), 'day')
    );
  });

  readonly canSubmit = computed(
    () =>
      this.formStatus() === 'VALID' &&
      !!this.imageUrl() &&
      (this.useWebImageForMobile() || !!this.mobileImageUrl()) &&
      !this.webRatioError() &&
      (this.useWebImageForMobile() || !this.mobileRatioError()) &&
      !this.dateRangeInvalid() &&
      !this.store.saving() &&
      !this.store.loading(),
  );

  constructor() {
    super();

    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(60)]],
      subtitle: ['', [Validators.maxLength(120)]],
      linkUrl: ['', [CustomValidator.urlLinkValidator()]],
      startDate: [''],
      endDate: [''],
    });

    this.formValue = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
    this.formStatus = toSignal(this.form.statusChanges, { initialValue: this.form.status });

    effect(() => {
      const banner = this.banner();
      if (!this.isEdit() || !banner || this.prefilled) {
        return;
      }
      this.prefilled = true;
      this.form.patchValue({
        title: banner.title,
        subtitle: banner.subtitle,
        linkUrl: banner.linkUrl,
        startDate: banner.startDate ? moment(banner.startDate).format('YYYY-MM-DD') : '',
        endDate: banner.endDate ? moment(banner.endDate).format('YYYY-MM-DD') : '',
      });
      this.imageUrl.set(banner.webImageUrl);
      this.fileName.set(this.fileNameFromUrl(banner.webImageUrl));
      this.fileSize.set('');
      this.webRatioError.set('');

      const sharesWebImage = !banner.mobileImageUrl || banner.mobileImageUrl === banner.webImageUrl;
      this.useWebImageForMobile.set(sharesWebImage);
      this.mobileImageUrl.set(sharesWebImage ? '' : banner.mobileImageUrl);
      this.mobileFileName.set(
        sharesWebImage ? '' : this.fileNameFromUrl(banner.mobileImageUrl),
      );
      this.mobileFileSize.set('');
      this.mobileRatioError.set('');

      const selectedGroups = banner.userGroupIds?.length
        ? banner.userGroupIds
        : banner.userGroups.map((group) => group.id);
      this.selectedIds.set(selectedGroups.filter(Boolean));
    });

    effect(() => {
      if (!this.store.saveSuccess()) {
        return;
      }
      this.store.resetSuccessState();
      this.openSuccessDialog();
    });
  }

  ngOnInit(): void {
    this.store.getUserGroups();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.bannerId.set(id);
      this.store.getBannerById(id);
    }
  }

  setScheduled(value: boolean) {
    this.isScheduled.set(value);
    const startDate = this.getControl('startDate');
    const endDate = this.getControl('endDate');

    if (value) {
      startDate.setValidators(Validators.required);
      endDate.setValidators(Validators.required);
    } else {
      startDate.clearValidators();
      endDate.clearValidators();
      startDate.setValue('');
      endDate.setValue('');
    }
    startDate.updateValueAndValidity();
    endDate.updateValueAndValidity();
  }

  async onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    await this.processSelectedFile(file, 'web');
  }

  async onMobileFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    await this.processSelectedFile(file, 'mobile');
  }

  setUseWebImageForMobile(value: boolean) {
    this.useWebImageForMobile.set(value);

    if (value) {
      this.clearMobileImage();
    }
  }

  removeImage() {
    this.selectedFile.set(null);
    this.imageUrl.set('');
    this.fileName.set('');
    this.fileSize.set('');
    this.webRatioError.set('');
  }

  removeMobileImage() {
    this.clearMobileImage();
  }

  submit() {
    if (!this.canSubmit()) {
      return;
    }

    const existing = this.banner();
    const startDate = this.isScheduled()
      ? moment(this.form.get('startDate')?.value, 'YYYY-MM-DD').startOf('day').toISOString()
      : existing?.startDate || new Date().toISOString();
    const endDate = this.isScheduled()
      ? moment(this.form.get('endDate')?.value, 'YYYY-MM-DD').endOf('day').toISOString()
      : existing?.endDate || null;

    const payload: CreateBannerRequest = {
      title: this.form.get('title')?.value?.trim(),
      subtitle: this.form.get('subtitle')?.value?.trim() || '',
      linkUrl: this.form.get('linkUrl')?.value?.trim() || '',
      startDate,
      endDate,
      enabled: existing?.enabled ?? true,
      webImage: this.selectedFile(),
      mobileImage: this.useWebImageForMobile() ? this.selectedFile() : this.mobileFile(),
      userGroupIds: this.selectedIds(),
    };

    if (this.isEdit()) {
      this.store.updateBanner({ ...payload, campaignId: this.bannerId() });
      return;
    }
    this.store.createBanner(payload);
  }

  goBack() {
    this.router.navigate(['/app/settings/banners']);
  }

  private clearMobileImage() {
    this.mobileFile.set(null);
    this.mobileImageUrl.set('');
    this.mobileFileName.set('');
    this.mobileFileSize.set('');
    this.mobileRatioError.set('');
  }

  /** Shared validation for web and mobile banner images. */
  private async processSelectedFile(file: File | undefined, target: 'web' | 'mobile') {
    if (!this.isValidImage(file)) {
      return;
    }

    this.setTargetError(target, '');

    let dimensions: { width: number; height: number };
    try {
      dimensions = await getImageDimensions(file);
    } catch {
      this.snackBar.openSnackBar('Could not read this image. Try another image.', SNACKBAR_CLASSE.ERROR);
      return;
    }

    if (!isBannerAspectRatio(dimensions.width, dimensions.height)) {
      this.clearTarget(target);
      this.setTargetError(
        target,
        `This image is ${dimensions.width}×${dimensions.height}. Banners must be ${BANNER_ASPECT_RATIO}:1 ` +
          `(width must be ${BANNER_ASPECT_RATIO} times the height). Crop the image to 3:1 before upload.`,
      );
      return;
    }

    this.acceptSelectedFile(file, target);
  }

  private acceptSelectedFile(file: File, target: 'web' | 'mobile') {
    if (target === 'web') {
      this.selectedFile.set(file);
      this.fileName.set(file.name);
      this.fileSize.set(this.formatFileSize(file.size));
      this.imageUrl.set(URL.createObjectURL(file));
      if (this.useWebImageForMobile()) {
        this.clearMobileImage();
      }
      return;
    }

    this.mobileFile.set(file);
    this.mobileFileName.set(file.name);
    this.mobileFileSize.set(this.formatFileSize(file.size));
    this.mobileImageUrl.set(URL.createObjectURL(file));
  }

  private clearTarget(target: 'web' | 'mobile') {
    if (target === 'web') {
      this.selectedFile.set(null);
      this.imageUrl.set('');
      this.fileName.set('');
      this.fileSize.set('');
      return;
    }
    this.mobileFile.set(null);
    this.mobileImageUrl.set('');
    this.mobileFileName.set('');
    this.mobileFileSize.set('');
  }

  private setTargetError(target: 'web' | 'mobile', message: string) {
    if (target === 'web') {
      this.webRatioError.set(message);
      return;
    }
    this.mobileRatioError.set(message);
  }

  private isValidImage(file: File | undefined): file is File {
    if (!file) {
      return false;
    }
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      this.snackBar.openSnackBar('Upload a PNG or JPG image', SNACKBAR_CLASSE.ERROR);
      return false;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      this.snackBar.openSnackBar('Image must be 5MB or less', SNACKBAR_CLASSE.ERROR);
      return false;
    }
    return true;
  }

  private formatFileSize(bytes: number): string {
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  private fileNameFromUrl(url: string): string {
    if (!url) {
      return '';
    }
    const lastSegment = url.split('?')[0].split('/').pop() || '';
    try {
      return decodeURIComponent(lastSegment);
    } catch {
      return lastSegment;
    }
  }

  private openSuccessDialog() {
    const dialogRef = this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent',
        description: `You have successfully sent a request to ${
          this.isEdit() ? 'update' : 'create'
        } a banner.`,
        icon: SNACKBAR_ICON.MESSAGE,
        btnText: 'Okay, got it',
        callback: () => this.dialog.closeAll(),
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });

    dialogRef.afterClosed().subscribe(() => this.goBack());
  }
}
