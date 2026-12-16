const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const statusDiv = document.getElementById('status');
const settingsPanel = document.getElementById('settingsPanel');
const btnToggleSettings = document.getElementById('btnToggleSettings');
const btnOpenFloating = document.getElementById('btnOpenFloating');
const radioDefault = document.querySelector('input[value="default"]');
const radioAutomatic = document.querySelector('input[value="automatic"]');
const cardOptDefault = document.getElementById('cardOptDefault');
const cardOptAutomatic = document.getElementById('cardOptAutomatic');
const currentModeBadge = document.getElementById('currentModeBadge');
const popupFolderInput = document.getElementById('popupFolderInput');

// 6 Recent Images Elements
const btnToggleRecent = document.getElementById('btnToggleRecent');
const recentContainer = document.getElementById('recentContainer');
const recentGrid = document.getElementById('recentGrid');
const recentChevron = document.getElementById('recentChevron');

const MAX_SIZE = 25 * 1024 * 1024; // 25 MB per file

document.addEventListener('DOMContentLoaded', async () => {
  checkFloatingWindowMode();
  setupFloatingWindowButton();
  await initSettingsUI();
  setupSettingsListeners();
  setupRecentImages();
});

document.getElementById('openDashboard').addEventListener('click', () => {
  chrome.tabs.create({ url: "dashboard.html" });
});

// --- Floating Window Setup ---
function checkFloatingWindowMode() {
  const urlParams = new URLSearchParams(window.location.search);
  const isFloating = urlParams.get('mode') === 'window';

  if (isFloating) {
    document.body.classList.add('floating-window-mode');
    if (btnOpenFloating) {
      btnOpenFloating.style.display = 'none'; // Sembunyikan tombol floating jika sudah di dalam floating window
    }
  }
}

function setupFloatingWindowButton() {
  if (!btnOpenFloating) return;

  btnOpenFloating.addEventListener('click', () => {
    const width = 430;
    const height = 660;
    const screenWidth = window.screen.availWidth || 1280;
    const left = Math.max(0, screenWidth - width - 20);
    const top = 60;

    if (typeof chrome !== 'undefined' && chrome.windows) {
      chrome.windows.create({
        url: chrome.runtime.getURL('popup.html?mode=window'),
        type: 'popup',
        width: width,
        height: height,
        left: left,
        top: top
      }, () => {
        window.close(); // Tutup popup standar
      });
    } else {
      window.open('popup.html?mode=window', '_blank', `width=${width},height=${height},left=${left},top=${top}`);
    }
  });
}

// --- 6 Recent Images Logic ---
function setupRecentImages() {
  loadRecentImages();

  btnToggleRecent.addEventListener('click', () => {
    recentContainer.classList.toggle('show');
    const isShowing = recentContainer.classList.contains('show');
    recentChevron.className = isShowing ? 'fa-solid fa-chevron-up text-muted' : 'fa-solid fa-chevron-down text-muted';
  });
}

async function loadRecentImages() {
  if (!recentGrid) return;
  try {
    const allImages = await getAllImagesFromDB();
    const recentSix = allImages.slice(0, 6);

    recentGrid.innerHTML = '';

    if (recentSix.length === 0) {
      recentGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 1rem;" class="text-xs text-muted">
          Belum ada gambar tersimpan
        </div>
      `;
      return;
    }

    recentSix.forEach(imgData => {
      const item = createRecentItem(imgData);
      recentGrid.appendChild(item);
    });
  } catch (err) {
    console.error('Error loading recent images:', err);
  }
}

function createRecentItem(imgData) {
  const item = document.createElement('div');
  item.className = 'popup-recent-item';

  const imgUrl = URL.createObjectURL(imgData.blob);

  item.innerHTML = `
    <img src="${imgUrl}" alt="${imgData.name}" loading="lazy">
    <div class="popup-recent-actions">
      <button class="btn-mini btn-primary btn-copy" title="Salin ke Clipboard">
        <i class="fa-solid fa-copy"></i>
      </button>
      <button class="btn-mini btn-outline btn-download" title="Download Gambar" style="background: var(--bg-card);">
        <i class="fa-solid fa-download"></i>
      </button>
    </div>
  `;

  // Copy Action
  item.querySelector('.btn-copy').addEventListener('click', (e) => {
    e.stopPropagation();
    handleCopy(imgData.blob);
  });

  // Download Action
  item.querySelector('.btn-download').addEventListener('click', (e) => {
    e.stopPropagation();
    downloadSingle(imgUrl, imgData.name);
  });

  // Click Item -> Open Dashboard
  item.addEventListener('click', () => {
    chrome.tabs.create({ url: "dashboard.html" });
  });

  return item;
}

// Settings Panel UI Init & Listeners
async function initSettingsUI() {
  const currentMode = await getUploadMode();
  const currentFolder = await getDownloadFolder();
  updateSettingsUI(currentMode, currentFolder);
}

function updateSettingsUI(mode, folder) {
  if (mode === 'automatic') {
    radioAutomatic.checked = true;
    cardOptAutomatic.classList.add('active');
    cardOptDefault.classList.remove('active');
    currentModeBadge.innerText = 'Automatic';
    currentModeBadge.className = 'settings-badge-tag auto';
  } else {
    radioDefault.checked = true;
    cardOptDefault.classList.add('active');
    cardOptAutomatic.classList.remove('active');
    currentModeBadge.innerText = 'Default';
    currentModeBadge.className = 'settings-badge-tag default';
  }

  if (folder !== undefined && popupFolderInput) {
    popupFolderInput.value = folder;
  }
}

function setupSettingsListeners() {
  btnToggleSettings.addEventListener('click', () => {
    settingsPanel.classList.toggle('show');
  });

  [radioDefault, radioAutomatic].forEach(radio => {
    radio.addEventListener('change', async (e) => {
      const mode = e.target.value;
      await setUploadMode(mode);
      const currentFolder = await getDownloadFolder();
      updateSettingsUI(mode, currentFolder);
      showStatus(`Mode Upload: ${mode === 'automatic' ? 'Automatic Download' : 'Default'}`, 'var(--lime-primary)');
    });
  });

  if (popupFolderInput) {
    popupFolderInput.addEventListener('change', async () => {
      const cleanPath = await setDownloadFolder(popupFolderInput.value);
      popupFolderInput.value = cleanPath;
      showStatus(`Folder download diubah ke: ${cleanPath}`, 'var(--lime-primary)');
    });
  }

  // Real-time Event Broadcast Listener
  onRealtimeChange((data) => {
    if (data.action === 'IMAGE_ADDED' || data.action === 'IMAGES_BULK_ADDED' || data.action === 'IMAGE_DELETED' || data.action === 'IMAGES_BULK_DELETED') {
      loadRecentImages();
    } else if (data.action === 'SETTINGS_UPDATED' && data.payload) {
      if (data.payload.uploadMode !== undefined) {
        getDownloadFolder().then(folder => updateSettingsUI(data.payload.uploadMode, folder));
      }
      if (data.payload.downloadFolder !== undefined) {
        popupFolderInput.value = data.payload.downloadFolder;
      }
    }
  });
}

// Klik Dropzone untuk membuka file picker
dropzone.addEventListener('click', (e) => {
  fileInput.click();
});

fileInput.addEventListener('change', (e) => {
  if (e.target.files.length > 0) {
    handleFiles(Array.from(e.target.files));
    fileInput.value = ''; // Reset input
  }
});

// Drag and Drop Events
dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropzone.classList.add('dragover');
});

dropzone.addEventListener('dragleave', () => {
  dropzone.classList.remove('dragover');
});

dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('dragover');
  if (e.dataTransfer.files.length > 0) {
    handleFiles(Array.from(e.dataTransfer.files));
  }
});

// Paste Event (Ctrl+V)
document.addEventListener('paste', (e) => {
  const items = (e.clipboardData || e.originalEvent.clipboardData).items;
  const imageFiles = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      const blob = item.getAsFile();
      if (blob) imageFiles.push(blob);
    }
  }

  if (imageFiles.length > 0) {
    handleFiles(imageFiles);
  }
});

async function handleFiles(files) {
  const validFiles = files.filter(f => f.type.startsWith('image/'));

  if (validFiles.length === 0) {
    showStatus('File harus berupa gambar', 'var(--danger)');
    return;
  }

  const oversized = validFiles.some(f => f.size > MAX_SIZE);
  if (oversized) {
    showStatus('Beberapa gambar melebihi batas 25MB', 'var(--danger)');
    return;
  }

  try {
    const total = validFiles.length;
    const mode = await getUploadMode();
    const folder = await getDownloadFolder();
    showStatus(`Memproses ${total} gambar...`, 'var(--lime-primary)');

    await saveMultipleImagesToDB(validFiles, (current, totalCount) => {
      showStatus(`Menyimpan ${current}/${totalCount} gambar...`, 'var(--lime-primary)');
    });

    const modeMsg = mode === 'automatic' ? ` (Terdownload ke ${folder}/)` : '';
    showStatus(`✅ ${total} Gambar berhasil disimpan!${modeMsg}`, 'var(--lime-primary)');

    // Refresh 6 recent thumbnails immediately
    loadRecentImages();

    setTimeout(() => {
      showStatus('', 'var(--text-muted)');
    }, 3000);
  } catch (err) {
    console.error(err);
    showStatus('Gagal menyimpan beberapa gambar', 'var(--danger)');
  }
}

// Utility Functions
async function handleCopy(blob) {
  try {
    let copyBlob = blob;
    if (blob.type !== 'image/png') copyBlob = await convertToPng(blob);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': copyBlob })]);
    showStatus("Berhasil disalin ke clipboard!", 'var(--lime-primary)');
  } catch (err) {
    console.error(err);
    showStatus("Gagal menyalin gambar.", 'var(--danger)');
  }
}

function convertToPng(blob) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width; canvas.height = img.height;
      canvas.getContext('2d').drawImage(img, 0, 0);
      canvas.toBlob((pngBlob) => { URL.revokeObjectURL(url); resolve(pngBlob); }, 'image/png');
    };
    img.onerror = reject; img.src = url;
  });
}

async function downloadSingle(url, filename) {
  const folder = await getDownloadFolder();
  const targetPath = folder ? `${folder}/${filename}` : filename;
  chrome.downloads.download({ url: url, filename: targetPath, saveAs: false });
}

function showStatus(text, color) {
  statusDiv.innerText = text;
  statusDiv.style.color = color;
}