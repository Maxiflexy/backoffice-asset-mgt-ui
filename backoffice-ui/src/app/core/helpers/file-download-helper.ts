import { HttpResponse } from '@angular/common/http';
import { saveAs } from 'file-saver';

export class DownloadHelper {
  static saveBlobResponse(res: HttpResponse<Blob> | Blob | any, fallbackName?: string): void {
    if (!res) return;

    fallbackName = fallbackName ?? 'download.csv';

    if (res instanceof Blob) {
      saveAs(res, fallbackName);
      return;
    }

    if (!res.body) return;

    const disposition = res.headers?.get ? (res.headers.get('content-disposition') ?? '') : '';
    // Supports filename*=UTF-8''name.csv and filename="name.csv"
    const match =
      /filename\*=UTF-8''([^;]+)/i.exec(disposition) ?? /filename="?([^";]+)"?/i.exec(disposition);

    const filename = match ? decodeURIComponent(match[1].trim()) : fallbackName;
    saveAs(res.body, filename);
  }

  static async readBlobError(error: any): Promise<string> {
    if (error?.error instanceof Blob) {
      try {
        const text = await error.error.text();
        return JSON.parse(text)?.message ?? text;
      } catch {
        return 'Export failed';
      }
    }
    return error?.error?.message ?? error?.message ?? 'Export failed';
  }
}
