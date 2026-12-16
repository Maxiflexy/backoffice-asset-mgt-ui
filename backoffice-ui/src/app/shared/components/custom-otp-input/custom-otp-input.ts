import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { NgxOtpInputComponent, OtpChangeEvent, OtpStatus } from 'ngx-otp-input';
import { Observable, scan, takeWhile, timer, tap } from 'rxjs';
import { OtpTimerPipe } from '../../pipes/otp-timer.pipe';

@Component({
  selector: 'app-custom-otp-input',
  standalone: true,
  imports: [CommonModule, MatIconModule, NgxOtpInputComponent, OtpTimerPipe],
  templateUrl: './custom-otp-input.html',
  styleUrl: './custom-otp-input.scss',
})
export class CustomOtpInputComponent implements OnInit, OnChanges {
  @ViewChild(NgxOtpInputComponent, { static: false }) otp!: NgxOtpInputComponent;
  @Input() otpLength: number = 6;
  @Input() hideValues: boolean = true;
  @Input() numbersOnly: boolean = true;
  @Input() status: OtpStatus = 'idle';
  @Input() mask: boolean = false;
  @Input() type: 'numeric' | 'alpha' | 'alphanumeric' = 'numeric';

  otpCode = '';
  @Input() sendingOtp: boolean = false;
  @Output() onResendOtp = new EventEmitter();
  @Output() onOtpComplete = new EventEmitter();
  timer$!: Observable<any>;
  timerValue: number = 180;

  regex: RegExp = /^[0-9]+$/;

  private readonly sanitizer = inject(DomSanitizer);
  private readonly iconRegistry = inject(MatIconRegistry);

  constructor() {
    this.iconRegistry.addSvgIcon(
      'timer',
      this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/timer.svg'),
    );
  }

  ngOnInit(): void {
    this.startCountDown(180);

    switch (this.type) {
      case 'numeric':
        this.regex = /^[0-9]$/;
        break;

      case 'alpha':
        this.regex = /^[a-zA-Z]$/;
        break;

      case 'alphanumeric':
        this.regex = /^[a-zA-Z0-9]$/;
        break;

      default:
        break;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    const mode = this.hideValues ? true : false;
    const regex = this.numbersOnly ? /^[0-9]+$/ : /^\S+$/;
  }

  onOtpChange(otp: OtpChangeEvent) {
    this.otpCode = otp.value;
    this.onOtpComplete.emit(this.otpCode);
  }

  /**
   * We create a timer that emits every second, and we scan the values to decrement the seconds. We then
   * take the values while the seconds are greater than or equal to 0
   * @param {number} seconds - number - The number of seconds to count down from.
   */
  startCountDown(seconds: number) {
    this.timerValue = seconds;
    this.timer$ = timer(0, 1000).pipe(
      scan((acc) => --acc, seconds),
      takeWhile((val) => val >= 0),
      tap((val) => {
        this.timerValue = val;
      }),
    );
  }

  resendOtp() {
    if (this.timerValue > 0 || this.sendingOtp) {
      return;
    }
    this.onResendOtp.emit();
    this.clearOtpFields();
    if (!this.sendingOtp) {
      this.startCountDown(180);
    }
  }

  clearOtpFields() {
    this.otpCode = '';
    this.otp?.reset();
  }
}
