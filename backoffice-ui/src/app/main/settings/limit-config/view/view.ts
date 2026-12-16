import { Component, inject, OnInit } from '@angular/core';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { Router } from '@angular/router';
import { LimitsStore } from '../../../../store/limits/limits.store';
import { CommonModule } from '@angular/common';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { LimitConfiguration } from '../../../../store/limits/limits.state';

@Component({
  selector: 'app-view',
  imports: [CustomBackButtonComponent, CustomButtonComponent, CommonModule, NgxSkeletonLoaderModule],
  templateUrl: './view.html',
  styleUrl: './view.scss',
})
export class View implements OnInit {
  private readonly router = inject(Router);
  readonly limitsStore = inject(LimitsStore);

  ngOnInit(): void {
    this.limitsStore.getLimits();
  }

  getLimit(activity: string): LimitConfiguration | undefined {
    return this.limitsStore.limitConfigurations().find((l) => l.limitActivity === activity);
  }

  editDefaultLimit() {
    this.router.navigate(['/app/settings/limit-config/edit-default-limit']);
  }

  setCustomLimit() {
    this.router.navigate(['/app/settings/limit-config/set-custom-limit']);
  }
}
