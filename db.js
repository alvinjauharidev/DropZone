const DB_NAME = 'ImageDropDB';
const DB_VERSION = 1;
const STORE_NAME = 'images';

// BroadcastChannel untuk sinkronisasi real-time antar popup dan dashboard
const syncChannel = new BroadcastChannel('dropzone_realtime_sync');

function notifyRealtimeChange(action, payload) {
  try {
    syncChannel.postMessage({ action, payload, timestamp: Date.now() });
  } catch (e) {
    console.error('Realtime broadcast error:', e);
  }
}

function onRealtimeChange(callback) {
  syncChannel.onmessage = (event) => {
    if (event.data && callback) {
      callback(event.data);
    }
  };
}

// --- Setting Helpers (Upload Mode & Custom Download Folder) ---
async function getUploadMode() {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['uploadMode'], (result) => {
        resolve(result.uploadMode || 'default');
      });
    } else {
      resolve(localStorage.getItem('dropzone_upload_mode') || 'default');
    }
  });
}

async function setUploadMode(mode) {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ uploadMode: mode }, () => {
        notifyRealtimeChange('SETTINGS_UPDATED', { uploadMode: mode });
        resolve();
      });
    } else {
      localStorage.setItem('dropzone_upload_mode', mode);
      notifyRealtimeChange('SETTINGS_UPDATED', { uploadMode: mode });
      resolve();
    }
  });
}

async function getDownloadFolder() {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['downloadFolder'], (result) => {
        resolve(result.downloadFolder || 'dropzone');
      });
    } else {
      resolve(localStorage.getItem('dropzone_download_folder') || 'dropzone');
    }
  });
}

async function setDownloadFolder(folderPath) {
  const cleanPath = (folderPath || 'dropzone').trim().replace(/^\/+|\/+$/g, '');
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ downloadFolder: cleanPath }, () => {
        notifyRealtimeChange('SETTINGS_UPDATED', { downloadFolder: cleanPath });
        resolve(cleanPath);
      });
    } else {
      localStorage.setItem('dropzone_download_folder', cleanPath);
      notifyRealtimeChange('SETTINGS_UPDATED', { downloadFolder: cleanPath });
      resolve(cleanPath);
    }
  });
}

async function triggerAutoDownload(imageItem) {
  try {
    if (typeof chrome !== 'undefined' && chrome.downloads) {
      const folder = await getDownloadFolder();
      const url = URL.createObjectURL(imageItem.blob);
      const filename = folder ? `${folder}/${imageItem.name}` : imageItem.name;
      chrome.downloads.download({
        url: url,
        filename: filename,
        saveAs: false
      });
    }
  } catch (err) {
    console.error('Auto download error:', err);
  }
}

function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = (event) => reject(event.target.error);
    request.onsuccess = (event) => resolve(event.target.result);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

async function saveImageToDB(file) {
  const db = await initDB();
  const mode = await getUploadMode();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const id = Date.now() + Math.floor(Math.random() * 1000);
    const extension = file.type ? file.type.split('/')[1] : 'png';
    const newImage = {
      id: id,
      name: file.name || `image_${id}.${extension}`,
      type: file.type || 'image/png',
      size: file.size,
      blob: file,
      createdAt: id
    };

    const request = store.add(newImage);
    request.onsuccess = () => {
      if (mode === 'automatic') {
        triggerAutoDownload(newImage);
      }
      notifyRealtimeChange('IMAGE_ADDED', newImage);
      resolve(newImage);
    };
    request.onerror = (e) => reject(e.target.error);
  });
}

// Bulk Upload dalam 1 transaksi IndexedDB tunggal + Pemicu Auto Download jika mode 'automatic'
async function saveMultipleImagesToDB(files, onProgress) {
  if (!files || files.length === 0) return [];

  const db = await initDB();
  const mode = await getUploadMode();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const savedImages = [];
    const baseId = Date.now();
    let count = 0;

    files.forEach((file, index) => {
      const id = baseId + index * 10 + Math.floor(Math.random() * 9);
      const extension = file.type ? file.type.split('/')[1] : 'png';
      const newImage = {
        id: id,
        name: file.name || `image_${id}.${extension}`,
        type: file.type || 'image/png',
        size: file.size,
        blob: file,
        createdAt: id
      };

      const req = store.add(newImage);
      req.onsuccess = () => {
        savedImages.push(newImage);
        count++;
        if (onProgress) onProgress(count, files.length);

        if (mode === 'automatic') {
          triggerAutoDownload(newImage);
        }
      };
    });

    transaction.oncomplete = () => {
      savedImages.sort((a, b) => b.id - a.id);
      notifyRealtimeChange('IMAGES_BULK_ADDED', savedImages);
      resolve(savedImages);
    };

    transaction.onerror = (e) => reject(e.target.error);
  });
}

async function getAllImagesFromDB() {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => {
      const results = request.result.sort((a, b) => b.id - a.id);
      resolve(results);
    };
    request.onerror = (e) => reject(e.target.error);
  });
}

async function deleteImageFromDB(id) {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    request.onsuccess = () => {
      notifyRealtimeChange('IMAGE_DELETED', { id });
      resolve();
    };
    request.onerror = (e) => reject(e.target.error);
  });
}

async function deleteMultipleImagesFromDB(ids) {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    let completed = 0;
    ids.forEach(id => {
      const req = store.delete(id);
      req.onsuccess = () => {
        completed++;
        if (completed === ids.length) {
          notifyRealtimeChange('IMAGES_BULK_DELETED', { ids });
          resolve();
        }
      };
    });
    transaction.onerror = (e) => reject(e.target.error);
  });
}

// Utility formatting helpers
function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatDate(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}