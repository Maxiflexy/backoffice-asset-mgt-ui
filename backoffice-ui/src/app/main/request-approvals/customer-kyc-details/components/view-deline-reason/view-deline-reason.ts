import { Component } from '@angular/core';
import { CustomButtonComponent } from '../../../../../shared/components/custom-button/custom-button';
import { CustomModalComponent } from '../../../../../shared/components/custom-modal/custom-modal';
import { MatDialogClose } from '@angular/material/dialog';

@Component({
  selector: 'app-view-deline-reason',
  imports: [CustomButtonComponent, CustomModalComponent, MatDialogClose],
  templateUrl: './view-deline-reason.html',
  styleUrl: './view-deline-reason.scss',
})
export class ViewDelineReason {}
