import {
  formatReceiptFilename,
  generateReceiptPdfBytes,
} from '@pitcheetah/shared/domain/receipt';
import type {
  ReceiptData,
  ReceiptPdfLabels,
} from '@pitcheetah/shared/domain/receipt';

export function downloadReceiptPdf(
  data: ReceiptData,
  labels: ReceiptPdfLabels,
): void {
  const bytes = generateReceiptPdfBytes(data, labels);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/pdf',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = formatReceiptFilename(data);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
