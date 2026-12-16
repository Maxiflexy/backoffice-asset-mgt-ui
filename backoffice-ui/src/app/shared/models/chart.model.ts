export class BarChart {
  public readonly sun: number;
  public readonly mon: number;
  public readonly tue: number;
  public readonly wed: number;
  public readonly thu: number;
  public readonly fri: number;
  public readonly sat: number;

  constructor(obj?: any) {
    this.sun = (obj && obj.sun) || 0;
    this.mon = (obj && obj.mon) || 0;
    this.tue = (obj && obj.tue) || 0;
    this.wed = (obj && obj.wed) || 0;
    this.thu = (obj && obj.thu) || 0;
    this.fri = (obj && obj.fri) || 0;
    this.sat = (obj && obj.sat) || 0;
  }
}
