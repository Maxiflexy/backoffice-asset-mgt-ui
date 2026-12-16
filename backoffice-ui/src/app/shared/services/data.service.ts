import { Injectable, signal, WritableSignal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DataService {
  data: WritableSignal<any> = signal(null);
  exporting = signal(false);

  sendData(data: any) {
    this.data.set(data);
  }

  setExporting(value: boolean) {
    this.exporting.set(value);
  }
}
