import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CustomButtonComponent } from '../custom-button/custom-button';

export interface OnboardingTourStep {
  title: string;
  description: string;
}

type OnboardingTourData = {
  steps: OnboardingTourStep[];
};

@Component({
  selector: 'app-onboarding-tour',
  standalone: true,
  imports: [CommonModule, CustomButtonComponent],
  templateUrl: './onboarding-tour.html',
  styleUrl: './onboarding-tour.scss',
})
export class OnboardingTour {
  public data = inject<OnboardingTourData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<OnboardingTour>);
  readonly steps: OnboardingTourStep[] = this.data?.steps || [];
  readonly currentIndex = signal(0);

  readonly currentStep = computed(() => this.steps[this.currentIndex()]);
  readonly isFirstStep = computed(() => this.currentIndex() === 0);
  readonly isLastStep = computed(() => this.currentIndex() === this.steps.length - 1);

  skip() {
    this.dialogRef.close();
  }

  previous() {
    if (!this.isFirstStep()) {
      this.currentIndex.set(this.currentIndex() - 1);
    }
  }

  next() {
    if (this.isLastStep()) {
      this.dialogRef.close();
    } else {
      this.currentIndex.set(this.currentIndex() + 1);
    }
  }

  goToStep(index: number) {
    this.currentIndex.set(index);
  }
}
