/**
 * Browser-side blob download helper.
 *
 * The /history/export endpoint returns a PDF stream. We turn the response
 * blob into an <a download> click and revoke the URL when done — no third
 * party dep needed.
 */
import type { AxiosResponse } from 'axios';

export function downloadBlob(resp: AxiosResponse<Blob>, fallbackName = 'devlocare.pdf') {
  const cd = resp.headers['content-disposition'] as string | undefined;
  let filename = fallbackName;
  if (cd) {
    const m = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(cd);
    if (m && m[1]) filename = decodeURIComponent(m[1]);
  }

  const url = URL.createObjectURL(resp.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
