// Installed in the bundled document only. The browser's download API is
// unavailable in WebView. Capture the Blob before a caller revokes its URL.
(() => {
  'use strict';
  const files = window.AudioFiles;
  if (!files || window.__offlineMusic) return;
  window.__offlineMusic = true;
  window.print = () => files.printPage();
  const click = HTMLAnchorElement.prototype.click;
  const create = URL.createObjectURL.bind(URL), revoke = URL.revokeObjectURL.bind(URL);
  const blobs = new Map();
  URL.createObjectURL = value => {
    const url = create(value);
    if (value instanceof Blob) blobs.set(url, value);
    return url;
  };
  URL.revokeObjectURL = url => { blobs.delete(url); revoke(url); };
  async function save(name, blob) {
    if (!files.begin(name)) {
      alert('Önce açık kaydetme işlemini tamamla.');
      return;
    }
    try {
      const chunkSize = 96 * 1024;
      for (let index = 0; index < blob.size; index += chunkSize) {
        const part = blob.slice(index, index + chunkSize);
        const bytes = new Uint8Array(await part.arrayBuffer());
        let raw = '';
        for (let offset = 0; offset < bytes.length; offset += 8192) {
          raw += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
        }
        if (!files.append(btoa(raw))) throw Error('write failed');
      }
      files.finish();
    } catch (_) {
      files.cancel();
      alert('Dosya hazırlanamadı. Boş alanı kontrol edip tekrar dene.');
    }
  }
  function handle(link) {
    if (!link || !link.download) return false;
    const blob = blobs.get(link.href);
    if (!blob) return false;
    save(link.download, blob);
    return true;
  }
  HTMLAnchorElement.prototype.click = function () {
    if (!handle(this)) click.call(this);
  };
  document.addEventListener('click', event => {
    if (!event.defaultPrevented && handle(event.target.closest('a[download]'))) event.preventDefault();
  }, true);
})();
