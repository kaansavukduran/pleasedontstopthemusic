// Local named project library persisted independently of the active draft.
(() => {
  'use strict';

  const STORAGE_KEY = 'pdm.projects';
  const MAX_PROJECTS = 24;
  const QUOTA_ERROR = 'Tarayıcı kayıt alanı dolu. Eski bir taslağı sil veya proje dosyası olarak indir.';
  const LIMIT_ERROR = 'En fazla 24 kayıtlı beste saklanabilir. Eski bir taslağı sil.';

  const clone = obj => JSON.parse(JSON.stringify(obj));

  function resolveStorage(storage) {
    const store = storage ?? globalThis.localStorage;
    if (!store || typeof store.getItem !== 'function' || typeof store.setItem !== 'function') {
      throw new Error('Tarayıcı kayıt alanı kullanılamıyor.');
    }
    return store;
  }

  function isEntry(item) {
    return item !== null &&
      typeof item === 'object' &&
      !Array.isArray(item) &&
      typeof item.id === 'string' &&
      item.id.length > 0 &&
      typeof item.title === 'string' &&
      item.project !== null &&
      typeof item.project === 'object';
  }

  function readEntries(store) {
    try {
      const raw = store.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(isEntry) : [];
    } catch {
      return [];
    }
  }

  function writeEntries(store, entries) {
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      throw new Error(QUOTA_ERROR);
    }
  }

  function makeId(entries) {
    const taken = new Set(entries.map(e => e.id));
    let id;
    do {
      id = 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
    } while (taken.has(id));
    return id;
  }

  function formatEntry(entry) {
    return {
      id: entry.id,
      title: entry.title,
      savedAt: entry.savedAt,
      bars: entry.bars,
      meter: entry.meter,
      bpm: entry.bpm,
      tracksCount: entry.tracksCount,
      project: clone(entry.project)
    };
  }

  function list(storage) {
    const store = resolveStorage(storage);
    return readEntries(store)
      .slice()
      .sort((a, b) => (Number(b.savedAt) || 0) - (Number(a.savedAt) || 0))
      .map(formatEntry);
  }

  function save(project, id, storage) {
    const store = resolveStorage(storage);
    if (id !== undefined && id !== null && typeof id !== 'string') {
      throw new Error('Geçersiz beste kimliği.');
    }
    const clean = Score.validate(project, Sound.instruments);
    const title = clean.title.trim() || 'Adsız beste';
    clean.title = title;

    const entries = readEntries(store);
    const targetId = id && id.trim() ? id.trim() : makeId(entries);
    const index = entries.findIndex(e => e.id === targetId);
    if (index < 0 && entries.length >= MAX_PROJECTS) {
      throw new Error(LIMIT_ERROR);
    }

    const maxAt = entries.reduce((max, item) => Math.max(max, Number(item.savedAt) || 0), 0);
    const entry = {
      id: targetId,
      title,
      savedAt: Math.max(Date.now(), maxAt + 1),
      bars: clean.bars,
      meter: clean.meter,
      bpm: clean.bpm,
      tracksCount: clean.tracks.length,
      project: clean
    };

    const next = entries.slice();
    if (index >= 0) next[index] = entry;
    else next.push(entry);

    writeEntries(store, next);
    return formatEntry(entry);
  }

  function findEntry(store, id) {
    if (typeof id !== 'string' || !id) throw new Error('Kayıtlı beste bulunamadı.');
    const entry = readEntries(store).find(e => e.id === id);
    if (!entry) throw new Error('Kayıtlı beste bulunamadı.');
    return entry;
  }

  function get(id, storage) {
    const store = resolveStorage(storage);
    const entry = findEntry(store, id);
    return clone(Score.validate(entry.project, Sound.instruments));
  }

  function duplicate(id, storage) {
    const store = resolveStorage(storage);
    const entry = findEntry(store, id);
    const copy = Score.validate(entry.project, Sound.instruments);
    copy.title = (entry.title || copy.title || 'Beste') + ' (kopya)';
    return save(copy, undefined, store);
  }

  function rename(id, title, storage) {
    const store = resolveStorage(storage);
    if (typeof title !== 'string' || !title.trim()) {
      throw new Error('Beste adı boş olamaz.');
    }
    const entry = findEntry(store, id);
    const updated = Score.validate(entry.project, Sound.instruments);
    updated.title = title.trim();
    return save(updated, entry.id, store);
  }

  function remove(id, storage) {
    const store = resolveStorage(storage);
    const entries = readEntries(store);
    const next = entries.filter(e => e.id !== id);
    if (next.length === entries.length) return false;
    writeEntries(store, next);
    return true;
  }

  function count(storage) {
    const store = resolveStorage(storage);
    return readEntries(store).length;
  }

  globalThis.ProjectLibrary = {
    list,
    save,
    get,
    duplicate,
    rename,
    remove,
    count
  };
})();
