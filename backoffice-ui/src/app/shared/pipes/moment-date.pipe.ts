import { Pipe, PipeTransform } from '@angular/core';
import moment from 'moment-timezone';

@Pipe({
  name: 'mdate',
  standalone: true,
})
export class MomentDatePipe implements PipeTransform {
  private readonly timezone = 'Africa/Lagos';

  transform(
    value: Date | string | moment.Moment | null | undefined,
    format = 'MMMM DD YYYY, h:mm a',
  ): string {
    if (!value) {
      return '';
    }

    const date = moment(value);

    if (!date.isValid()) {
      return '';
    }

    return date.tz(this.timezone).format(format);
  }
}
