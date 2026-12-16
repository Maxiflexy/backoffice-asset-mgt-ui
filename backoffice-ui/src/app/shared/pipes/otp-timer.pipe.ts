import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'otpTimer',
  standalone: true,
})
export class OtpTimerPipe implements PipeTransform {
  transform(value: number | null, ...args: unknown[]): unknown {
    if (!value) {
      value = 0;
    }
    return `${Math.floor(value / 60)}:${('0' + (value % 60)).slice(-2)}`;
  }
}
