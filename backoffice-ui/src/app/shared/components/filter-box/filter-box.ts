import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { DomSanitizer } from '@angular/platform-browser';
import moment from 'moment';
import { Subject } from 'rxjs';
import { CustomValidator } from '../../ui-elements/validators/custom-validator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CommonModule } from '@angular/common';
import { MatInputModule } from '@angular/material/input';
import { CustomButtonComponent } from '../custom-button/custom-button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { RemoveUnderscorePipe } from '../../pipes/remove-underscore.pipe';

@Component({
  selector: 'app-filter-box',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    MatIconModule,
    MatInputModule,
    MatExpansionModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatSelectModule,
    CustomButtonComponent,
    RemoveUnderscorePipe,
  ],
  templateUrl: './filter-box.html',
  styleUrls: ['./filter-box.scss'],
})
export class FilterBoxComponent implements OnInit {
  @Output() transactionFilters: EventEmitter<any> = new EventEmitter();

  isLoading = false;
  filterForm: UntypedFormGroup | any;
  @Input() actionType: string = 'filter';
  @Input() minDate?: Date | string = new Date();
  @Input() maxDate?: Date | string = new Date();
  unsubscribe: Subject<boolean> = new Subject();

  @Input() selectables: any;
  @Input() requireDate: boolean = true;

  @Output() closeFilter = new EventEmitter<void>();

  constructor(
    private formBuilder: UntypedFormBuilder,
    private iconRegistry: MatIconRegistry,
    private sanitizer: DomSanitizer,
  ) {
    this.iconRegistry.addSvgIcon(
      'calendar',
      this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/calendar.svg'),
    );
    this.iconRegistry.addSvgIcon(
      'filter',
      this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/filter.svg'),
    );

    this.filterForm = this.formBuilder.group({
      startDate: new UntypedFormControl(null, Validators.compose([])),
      endDate: new UntypedFormControl(null, Validators.compose([])),
    });
  }

  ngOnInit(): void {
    if (this.selectables) {
      this.selectables.map((a: any) => {
        this.filterForm.addControl(a.formTitle, new UntypedFormControl(null));
      });
    }

    // if (this.requireDate) {
    //   this.setDateRequired();
    // }
  }

  // ngAfterViewInit() {}

  onSubmit(form: UntypedFormGroup) {
    if (!this.dateValid()) {
      CustomValidator.validateAllFormFields(this.filterForm);
      return;
    }
    this.transactionFilters.emit(form.value);
    this.closeFilter.emit();
  }

  reset() {
    this.filterForm.reset();
    this.transactionFilters.emit(this.filterForm.value);
  }

  onSelectionChange(event: MatSelectChange, title: string) {
    this.filterForm.controls[title].setValue(event.value);
    if (title == 'dateOption') {
      this.setPresetDate(event.value);
    }
  }

  setPresetDate(data: string) {
    const endDate = moment().format('YYYY-MM-DD');
    this.filterForm.controls['endDate'].setValue(endDate);

    switch (data) {
      case 'This month':
        this.filterForm.controls['startDate'].setValue(
          moment().startOf('month').format('YYYY-MM-DD'),
        );

        break;
      case 'This week':
        this.filterForm.controls['startDate'].setValue(
          moment().startOf('week').format('YYYY-MM-DD'),
        );
        break;
      default:
        return;
    }
  }

  clearDateOption() {
    if (this.filterForm.controls['dateOption']) {
      this.filterForm.controls['dateOption'].setValue(null);
    }
  }

  onStartDateSelected(event: MatDatepickerInputEvent<Date>) {
    const startDate = moment(event.value).format('YYYY-MM-DD');
    // const startDate = moment(event.value).format('YYYY-MM-DD[T]00:00:00');

    this.filterForm.controls['startDate'].setValue(startDate);
  }

  onEndDateSelected(event: MatDatepickerInputEvent<Date>) {
    const endDate = moment(event.value).format('YYYY-MM-DD');
    this.filterForm.controls['endDate'].setValue(endDate);
  }

  setDateRequired() {
    this.filterForm.controls['startDate'].setValidators(Validators.required);
    this.filterForm.controls['endDate'].setValidators(Validators.required);
  }

  dateValid() {
    return this.filterForm.controls['startDate'].valid && this.filterForm.controls['endDate'].valid;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next(true);
    this.unsubscribe.unsubscribe();
  }
}
