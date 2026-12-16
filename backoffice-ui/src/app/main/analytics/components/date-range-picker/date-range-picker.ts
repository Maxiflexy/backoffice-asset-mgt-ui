import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import moment, { Moment } from 'moment';

interface CalendarDay {
  date: Moment;
  dayNum: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

@Component({
  selector: 'app-date-range-picker',
  imports: [CommonModule, MatIconModule, CustomButtonComponent],
  templateUrl: './date-range-picker.html',
  styleUrl: './date-range-picker.scss',
})
export class DateRangePickerDialog {
  private readonly dialogRef = inject(MatDialogRef<DateRangePickerDialog>);
  readonly data = inject(MAT_DIALOG_DATA);

  readonly DAY_HEADERS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  readonly maxDate: Moment | null = this.data?.maxDate
    ? moment(this.data.maxDate)
    : null;

  currentMonth = signal<Moment>(
    this.data?.from
      ? moment(this.data.from).startOf('month')
      : moment().startOf('month'),
  );

  startDate = signal<Moment | null>(
    this.data?.from ? moment(this.data.from) : null,
  );
  endDate = signal<Moment | null>(
    this.data?.to ? moment(this.data.to) : null,
  );
  hoverDate = signal<Moment | null>(null);

  leftMonthLabel = computed(() => this.currentMonth().format('MMMM YYYY'));
  rightMonthLabel = computed(() =>
    this.currentMonth().clone().add(1, 'month').format('MMMM YYYY'),
  );

  leftWeeks = computed(() =>
    this.toWeeks(this.buildCalendarDays(this.currentMonth())),
  );
  rightWeeks = computed(() =>
    this.toWeeks(this.buildCalendarDays(this.currentMonth().clone().add(1, 'month'))),
  );

  canApply = computed(() => !!this.startDate() && !!this.endDate());

  canGoNext = computed(
    () =>
      !this.maxDate ||
      !this.currentMonth().clone().add(1, 'month').isAfter(this.maxDate, 'month'),
  );

  isDisabled(date: Moment): boolean {
    return !!this.maxDate && date.isAfter(this.maxDate, 'day');
  }

  prevMonth(): void {
    this.currentMonth.update(m => m.clone().subtract(1, 'month'));
  }

  nextMonth(): void {
    if (!this.canGoNext()) return;
    this.currentMonth.update(m => m.clone().add(1, 'month'));
  }

  selectDate(date: Moment): void {
    if (this.isDisabled(date)) return;

    const start = this.startDate();
    const end = this.endDate();

    if (!start || (start && end)) {
      this.startDate.set(date.clone());
      this.endDate.set(null);
    } else if (date.isBefore(start, 'day')) {
      this.startDate.set(date.clone());
    } else {
      this.endDate.set(date.clone());
    }
  }

  onDayHover(date: Moment): void {
    if (this.isDisabled(date)) return;
    if (this.startDate() && !this.endDate()) {
      this.hoverDate.set(date.clone());
    }
  }

  onCalendarLeave(): void {
    this.hoverDate.set(null);
  }

  isStart(date: Moment): boolean {
    const start = this.startDate();
    return !!start && date.isSame(start, 'day');
  }

  isEnd(date: Moment): boolean {
    const end = this.endDate();
    return !!end && date.isSame(end, 'day');
  }

  isHoverEnd(date: Moment): boolean {
    if (this.endDate()) return false;
    const hover = this.hoverDate();
    const start = this.startDate();
    return !!hover && !!start && date.isSame(hover, 'day') && !date.isSame(start, 'day');
  }

  isInRange(date: Moment): boolean {
    const start = this.startDate();
    if (!start) return false;
    const end = this.endDate() ?? this.hoverDate();
    if (!end) return false;
    const lo = end.isBefore(start, 'day') ? end : start;
    const hi = end.isBefore(start, 'day') ? start : end;
    return date.isAfter(lo, 'day') && date.isBefore(hi, 'day');
  }

  apply(): void {
    if (!this.canApply()) return;
    this.dialogRef.close({
      from: this.startDate()!.format('YYYY-MM-DD'),
      to: this.endDate()!.format('YYYY-MM-DD'),
    });
  }

  cancel(): void {
    this.dialogRef.close(null);
  }

  private buildCalendarDays(m: Moment): CalendarDay[] {
    const days: CalendarDay[] = [];
    const startOfMonth = m.clone().startOf('month');
    const endOfMonth = m.clone().endOf('month');
    const today = moment();

    for (let i = startOfMonth.day(); i > 0; i--) {
      const date = startOfMonth.clone().subtract(i, 'days');
      days.push({ date, dayNum: date.date(), isCurrentMonth: false, isToday: false });
    }

    for (let d = 1; d <= endOfMonth.date(); d++) {
      const date = m.clone().date(d);
      days.push({ date, dayNum: d, isCurrentMonth: true, isToday: date.isSame(today, 'day') });
    }

    const target = Math.ceil(days.length / 7) * 7;
    while (days.length < target) {
      const date = days[days.length - 1].date.clone().add(1, 'day');
      days.push({ date, dayNum: date.date(), isCurrentMonth: false, isToday: false });
    }

    return days;
  }

  private toWeeks(days: CalendarDay[]): CalendarDay[][] {
    const weeks: CalendarDay[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
    return weeks;
  }
}
