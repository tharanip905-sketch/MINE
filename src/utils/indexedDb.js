const DB_NAME = 'our_little_universe_db';
const DB_VERSION = 1;
const STORE_NAME = 'surprise_photos';

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open photo database.'));
  });
}

function makeKey(surpriseId, slot) {
  return `${surpriseId}::slot${slot}`;
}

export async function saveSurprisePhoto(surpriseId, slot, image) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({
      key: makeKey(surpriseId, slot),
      surpriseId,
      slot,
      image,
      removed: false,
      updatedAt: Date.now(),
    });
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Could not save photo to IndexedDB.'));
    };
  });
}

export async function markSurprisePhotoRemoved(surpriseId, slot) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({
      key: makeKey(surpriseId, slot),
      surpriseId,
      slot,
      image: null,
      removed: true,
      updatedAt: Date.now(),
    });
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Could not remove photo from IndexedDB.'));
    };
  });
}

export async function deleteSurprisePhotoRecord(surpriseId, slot) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(makeKey(surpriseId, slot));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Could not reset photo in IndexedDB.'));
    };
  });
}

export async function loadAllSurprisePhotos() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const records = request.result || [];
      const map = {};
      for (const rec of records) {
        if (!map[rec.surpriseId]) map[rec.surpriseId] = {};
        map[rec.surpriseId][`slot${rec.slot}`] = {
          image: rec.image,
          removed: Boolean(rec.removed),
        };
      }
      db.close();
      resolve(map);
    };
    request.onerror = () => {
      db.close();
      reject(request.error || new Error('Could not load saved photos from IndexedDB.'));
    };
  });
}

const ALLOWED_SURPRISE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SURPRISE_BYTES = 12 * 1024 * 1024; // 12 MB

/**
 * Validates JPG, JPEG, PNG, or WEBP and reads directly as a Data URL
 * for persistent IndexedDB storage (no localStorage bloat).
 */
export function readSurpriseImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('Please select an image file.'));
      return;
    }

    const typeOk =
      ALLOWED_SURPRISE_TYPES.includes(file.type.toLowerCase()) ||
      /\.(jpe?g|png|webp)$/i.test(file.name);

    if (!typeOk) {
      reject(new Error('Only JPG, JPEG, PNG, and WEBP images are supported.'));
      return;
    }

    if (file.size > MAX_SURPRISE_BYTES) {
      reject(new Error('Image size must be 12 MB or smaller.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read the selected image.'));
    reader.readAsDataURL(file);
  });
}
