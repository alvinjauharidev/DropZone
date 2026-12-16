const grid = document.getElementById('grid');
const body = document.body;
const btnRefresh = document.getElementById('btnRefresh');
const btnToggleSelect = document.getElementById('btnToggleSelect');
const floatingBar = document.getElementById('floatingBar');
const selectedCountText = document.getElementById('selectedCount');
const btnSelectAll = document.getElementById('btnSelectAll');
const selectAllText = document.getElementById('selectAllText');
const btnBulkDownload = document.getElementById('btnBulkDownload');
const btnBulkDelete = document.getElementById('btnBulkDelete');
const btnCancelSelect = document.getElementById('btnCancelSelect');

// Dashboard Upload & Banner Elements
const dashFileInput = document.getElementById('dashFileInput');
const btnDashUpload = document.getElementById('btnDashUpload');
const btnBannerUpload = document.getElementById('btnBannerUpload');
const dashDropzone = document.getElementById('dashDropzone');
const dashModeText = document.getElementById('dashModeText');
const dashFolderText = document.getElementById('dashFolderText');

// Lightbox Modal Elements
const lightboxModal = document.getElementById('lightboxModal');
const modalTitle = document.getElementById('modalTitle');
const modalSub = document.getElementById('modalSub');
const modalImg = document.getElementById('modalImg');
const modalClose = document.getElementById('modalClose');
const modalBtnCopy = document.getElementById('modalBtnCopy');
const modalBtnDownload = document.getElementById('modalBtnDownload');
const modalBtnDelete = document.getElementById('modalBtnDelete');

// Settings Modal Elements
const btnOpenSettings = document.getElementById('btnOpenSettings');
const settingsModal = document.getElementById('settingsModal');
const settingsModalClose = document.getElementById('settingsModalClose');
const btnSaveSettings = document.getElementById('btnSaveSettings');
const dashOptDefault = document.getElementById('dashOptDefault');
const dashOptAutomatic = document.getElementById('dashOptAutomatic');
const radioDashDefault = document.querySelector('input[name="dashUploadMode"][value="default"]');
const radioDashAutomatic = document.querySelector('input[name="dashUploadMode"][value="automatic"]');
const dashFolderInput = document.getElementById('dashFolderInput');

// State Management
let isSelectionMode = false;
let selectedIds = new Set();
let allImagesData = [];
let activeModalImageData = null;

// FontAwesome Icon Templates
const FA_COPY = `<i class="fa-solid fa-copy"></i>`;
const FA_DOWNLOAD = `<i class="fa-solid fa-download"></i>`;
const FA_DELETE = `<i class="fa-solid fa-trash-can"></i>`;
const FA_EXPAND = `<i class="fa-solid fa-expand"></i>`;

document.addEventListener('DOMContentLoaded', async () => {
  loadImages();
  setupRealtimeListener();
  setupUploadListeners();
  setupLightboxListeners();
  setupRefreshListener();
  await setupSettingsModal();
});

// --- Manual Refresh Button Setup ---
function setupRefreshListener() {
  btnRefresh.addEventListener('click', async () => {
    btnRefresh.classList.add('refreshing');
    await loadImages();
    setTimeout(() => {
      btnRefresh.classList.remove('refreshing');
      showToast("Galeri diperbarui!");
    }, 400);
  });
}

// --- Settings Modal & State Setup ---
async function setupSettingsModal() {
  const currentMode = await getUploadMode();
  const currentFolder = await getDownloadFolder();
  updateSettingsUIState(currentMode, currentFolder);

  btnOpenSettings.addEventListener('click', () => {
    settingsModal.classList.add('open');
  });

  settingsModalClose.addEventListener('click', () => {
    settingsModal.classList.remove('open');
  });

  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) settingsModal.classList.remove('open');
  });

  [radioDashDefault, radioDashAutomatic].forEach(radio => {
    radio.addEventListener('change', (e) => {
      const mode = e.target.value;
      if (mode === 'automatic') {
        dashOptAutomatic.classList.add('active');
        dashOptDefault.classList.remove('active');
      } else {
        dashOptDefault.classList.add('active');
        dashOptAutomatic.classList.remove('active');
      }
    });
  });

  btnSaveSettings.addEventListener('click', async () => {
    const selectedMode = document.querySelector('input[name="dashUploadMode"]:checked').value;
    const folderValue = dashFolderInput.value;
    
    await setUploadMode(selectedMode);
    const cleanFolder = await setDownloadFolder(folderValue);
    
    updateSettingsUIState(selectedMode, cleanFolder);
    settingsModal.classList.remove('open');
    showToast(`Pengaturan disimpan!`);
  });
}

function updateSettingsUIState(mode, folder) {
  if (mode === 'automatic') {
    radioDashAutomatic.checked = true;
    dashOptAutomatic.classList.add('active');
    dashOptDefault.classList.remove('active');
    dashModeText.innerText = 'Automatic Download';
  } else {
    radioDashDefault.checked = true;
    dashOptDefault.classList.add('active');
    dashOptAutomatic.classList.remove('active');
    dashModeText.innerText = 'Default';
  }

  if (folder !== undefined) {
    if (dashFolderInput) dashFolderInput.value = folder;
    if (dashFolderText) dashFolderText.innerText = folder || 'dropzone';
  }
}

// --- Real-time Sync & Auto-Refresh Listener ---
function setupRealtimeListener() {
  onRealtimeChange((data) => {
    if (data.action === 'IMAGE_ADDED' && data.payload) {
      handleSingleImageAddedRealtime(data.payload);
    } else if (data.action === 'IMAGES_BULK_ADDED' && data.payload) {
      handleBulkImagesAddedRealtime(data.payload);
    } else if (data.action === 'IMAGE_DELETED' && data.payload) {
      const card = grid.querySelector(`.card[data-id="${data.payload.id}"]`);
      if (card) {
        card.remove();
        allImagesData = allImagesData.filter(img => img.id !== data.payload.id);
        selectedIds.delete(data.payload.id);
        updateFloatingBar();
        checkEmptyState();
      }
    } else if (data.action === 'IMAGES_BULK_DELETED' && data.payload) {
      const idsSet = new Set(data.payload.ids);
      idsSet.forEach(id => {
        const card = grid.querySelector(`.card[data-id="${id}"]`);
        if (card) card.remove();
        selectedIds.delete(id);
      });
      allImagesData = allImagesData.filter(img => !idsSet.has(img.id));
      updateFloatingBar();
      checkEmptyState();
    } else if (data.action === 'SETTINGS_UPDATED' && data.payload) {
      if (data.payload.uploadMode !== undefined) {
        getDownloadFolder().then(folder => updateSettingsUIState(data.payload.uploadMode, folder));
      }
      if (data.payload.downloadFolder !== undefined) {
        getUploadMode().then(mode => updateSettingsUIState(mode, data.payload.downloadFolder));
      }
    }
  });
}

function handleSingleImageAddedRealtime(newImg) {
  if (!allImagesData.some(img => img.id === newImg.id)) {
    allImagesData.unshift(newImg);
    
    const emptyState = grid.querySelector('.empty-state');
    if (emptyState) grid.innerHTML = '';
    
    const card = createCard(newImg);
    grid.insertBefore(card, grid.firstChild);
    btnToggleSelect.style.display = 'inline-flex';
    showToast("1 gambar baru ditambahkan!");
  }
}

function handleBulkImagesAddedRealtime(newImages) {
  if (!newImages || newImages.length === 0) return;

  const existingIds = new Set(allImagesData.map(img => img.id));
  const trulyNewImages = newImages.filter(img => !existingIds.has(img.id));

  if (trulyNewImages.length > 0) {
    allImagesData.unshift(...trulyNewImages);

    const emptyState = grid.querySelector('.empty-state');
    if (emptyState) grid.innerHTML = '';

    const fragment = document.createDocumentFragment();
    trulyNewImages.forEach(imgData => {
      const card = createCard(imgData);
      fragment.appendChild(card);
    });

    grid.insertBefore(fragment, grid.firstChild);
    btnToggleSelect.style.display = 'inline-flex';
    showToast(`${trulyNewImages.length} gambar baru ditambahkan!`);
  }
}

// --- Load Images from IndexedDB ---
async function loadImages() {
  grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem;"><p class="text-muted text-sm"><i class="fa-solid fa-spinner fa-spin mr-2"></i> Memuat galeri...</p></div>';
  try {
    allImagesData = await getAllImagesFromDB();
    grid.innerHTML = '';

    if (allImagesData.length === 0) {
      renderEmptyState();
      btnToggleSelect.style.display = 'none';
      return;
    }

    btnToggleSelect.style.display = 'inline-flex';
    allImagesData.forEach(imgData => {
      const card = createCard(imgData);
      grid.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem;"><p class="text-danger">Gagal memuat galeri gambar.</p></div>';
  }
}

function renderEmptyState() {
  grid.innerHTML = `
    <div class="empty-state" style="grid-column: 1/-1;">
      <div class="empty-state-icon">
        <i class="fa-solid fa-images"></i>
      </div>
      <h3 class="font-semibold text-base">Belum Ada Gambar</h3>
      <p class="text-xs text-muted mt-1" style="max-width: 380px; margin-left: auto; margin-right: auto;">
        Drag & Drop file ke sini, tekan <kbd style="background: rgba(255,255,255,0.1); padding: 1px 4px; border-radius: 3px;">Ctrl+V</kbd>, atau pilih file.
      </p>
    </div>
  `;
}

function checkEmptyState() {
  if (allImagesData.length === 0) {
    renderEmptyState();
    if (isSelectionMode) toggleSelectionMode(false);
    btnToggleSelect.style.display = 'none';
  }
}

// --- Create Gallery Card Element ---
function createCard(imgData) {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.id = imgData.id;

  const imgUrl = URL.createObjectURL(imgData.blob);
  const formattedSize = formatFileSize(imgData.size);

  card.innerHTML = `
    <div class="check-indicator"><i class="fa-solid fa-check"></i></div>
    <div class="card-img-wrapper">
      <img src="${imgUrl}" alt="${imgData.name}" loading="lazy">
      <div class="card-img-overlay">
        <span class="btn btn-primary text-xs" style="padding: 0.4rem 0.75rem;">
          ${FA_EXPAND} <span>Pratinjau</span>
        </span>
      </div>
    </div>
    <div class="card-meta">
      <span class="card-title" title="${imgData.name}">${imgData.name}</span>
      <span class="card-size">${formattedSize}</span>
    </div>
    <div class="card-actions">
      <button class="btn btn-outline btn-copy" title="Salin Gambar">${FA_COPY} <span>Salin</span></button>
      <button class="btn btn-outline btn-download" title="Download Gambar">${FA_DOWNLOAD} <span>Download</span></button>
      <button class="btn btn-danger btn-delete" title="Hapus Gambar">${FA_DELETE}</button>
    </div>
  `;

  // Klik Card Image / Overlay -> Open Lightbox Modal (atau Selection)
  card.querySelector('.card-img-wrapper').addEventListener('click', (e) => {
    if (isSelectionMode) {
      toggleCardSelection(imgData.id, card);
    } else {
      openLightbox(imgData, imgUrl);
    }
  });

  // Klik Card secara keseluruhan saat Selection Mode
  card.addEventListener('click', (e) => {
    if (isSelectionMode) {
      toggleCardSelection(imgData.id, card);
    }
  });

  // Individual Actions
  card.querySelector('.btn-copy').addEventListener('click', (e) => {
    e.stopPropagation();
    handleCopy(imgData.blob);
  });

  card.querySelector('.btn-download').addEventListener('click', (e) => {
    e.stopPropagation();
    downloadSingle(imgUrl, imgData.name);
  });

  card.querySelector('.btn-delete').addEventListener('click', async (e) => {
    e.stopPropagation();
    await deleteImageFromDB(imgData.id);
    URL.revokeObjectURL(imgUrl);
    card.remove();
    allImagesData = allImagesData.filter(img => img.id !== imgData.id);
    selectedIds.delete(imgData.id);
    updateFloatingBar();
    checkEmptyState();
    showToast("Gambar dihapus");
  });

  return card;
}

function toggleCardSelection(id, card) {
  if (selectedIds.has(id)) {
    selectedIds.delete(id);
    card.classList.remove('selected');
  } else {
    selectedIds.add(id);
    card.classList.add('selected');
  }
  updateFloatingBar();
}

// --- Lightbox Modal Logic ---
function openLightbox(imgData, imgUrl) {
  activeModalImageData = { imgData, imgUrl };
  modalImg.src = imgUrl;
  modalTitle.innerText = imgData.name;
  
  const formattedSize = formatFileSize(imgData.size);
  const formattedTime = formatDate(imgData.createdAt || imgData.id);
  modalSub.innerText = `${formattedSize} • ${formattedTime}`;

  // Hitung dimensi gambar
  const tempImg = new Image();
  tempImg.onload = () => {
    modalSub.innerText = `${formattedSize} • ${tempImg.naturalWidth} × ${tempImg.naturalHeight} px • ${formattedTime}`;
  };
  tempImg.src = imgUrl;

  lightboxModal.classList.add('open');
}

function closeLightbox() {
  lightboxModal.classList.remove('open');
  activeModalImageData = null;
}

function setupLightboxListeners() {
  modalClose.addEventListener('click', closeLightbox);
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightboxModal.classList.contains('open')) {
      closeLightbox();
    }
  });

  modalBtnCopy.addEventListener('click', () => {
    if (activeModalImageData) handleCopy(activeModalImageData.imgData.blob);
  });

  modalBtnDownload.addEventListener('click', () => {
    if (activeModalImageData) downloadSingle(activeModalImageData.imgUrl, activeModalImageData.imgData.name);
  });

  modalBtnDelete.addEventListener('click', async () => {
    if (activeModalImageData) {
      const id = activeModalImageData.imgData.id;
      await deleteImageFromDB(id);
      closeLightbox();
      const card = grid.querySelector(`.card[data-id="${id}"]`);
      if (card) card.remove();
      allImagesData = allImagesData.filter(img => img.id !== id);
      selectedIds.delete(id);
      updateFloatingBar();
      checkEmptyState();
      showToast("Gambar dihapus dari galeri");
    }
  });
}

// --- Upload Logic on Dashboard ---
function setupUploadListeners() {
  const triggerPicker = () => dashFileInput.click();
  btnDashUpload.addEventListener('click', triggerPicker);
  btnBannerUpload.addEventListener('click', triggerPicker);

  dashFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      processDashboardFiles(Array.from(e.target.files));
      dashFileInput.value = '';
    }
  });

  // Drag & Drop pada banner / dashboard
  [dashDropzone, body].forEach(target => {
    target.addEventListener('dragover', (e) => {
      e.preventDefault();
      dashDropzone.classList.add('dragover');
    });

    target.addEventListener('dragleave', (e) => {
      if (e.target === target) dashDropzone.classList.remove('dragover');
    });

    target.addEventListener('drop', (e) => {
      e.preventDefault();
      dashDropzone.classList.remove('dragover');
      if (e.dataTransfer.files.length > 0) {
        processDashboardFiles(Array.from(e.dataTransfer.files));
      }
    });
  });

  // Paste handler (Ctrl+V) langsung di Dashboard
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
      processDashboardFiles(imageFiles);
    }
  });
}

async function processDashboardFiles(files) {
  const validFiles = files.filter(f => f.type.startsWith('image/'));
  if (validFiles.length === 0) {
    showToast("File harus berupa gambar!");
    return;
  }

  const total = validFiles.length;
  const mode = await getUploadMode();
  const folder = await getDownloadFolder();
  showToast(`Menyimpan ${total} gambar...`);

  try {
    await saveMultipleImagesToDB(validFiles, (current, totalCount) => {
      showToast(`Menyimpan ${current}/${totalCount} gambar...`);
    });

    const modeMsg = mode === 'automatic' ? ` (Terdownload ke ${folder}/)` : '';
    showToast(`✅ ${total} gambar berhasil ditambahkan!${modeMsg}`);
  } catch (err) {
    console.error(err);
    showToast("Gagal menyimpan gambar");
  }
}

// --- Selection & Bulk Actions ---
function toggleSelectionMode(forceState = null) {
  isSelectionMode = forceState !== null ? forceState : !isSelectionMode;

  if (isSelectionMode) {
    body.classList.add('selection-mode');
    btnToggleSelect.querySelector('span:last-child').innerText = "Batalkan Pilihan";
    updateFloatingBar();
  } else {
    body.classList.remove('selection-mode');
    btnToggleSelect.querySelector('span:last-child').innerText = "Pilih Beberapa";
    selectedIds.clear();
    document.querySelectorAll('.card.selected').forEach(c => c.classList.remove('selected'));
    updateFloatingBar();
  }
}

btnToggleSelect.addEventListener('click', () => toggleSelectionMode());
btnCancelSelect.addEventListener('click', () => toggleSelectionMode(false));

// Handler Tombol Pilih Semua / Batal Pilih Semua
btnSelectAll.addEventListener('click', () => {
  if (allImagesData.length === 0) return;

  const isAllSelected = selectedIds.size === allImagesData.length;
  if (isAllSelected) {
    // Unselect All
    selectedIds.clear();
    document.querySelectorAll('.card.selected').forEach(c => c.classList.remove('selected'));
  } else {
    // Select All
    allImagesData.forEach(img => selectedIds.add(img.id));
    document.querySelectorAll('.card').forEach(c => c.classList.add('selected'));
  }
  updateFloatingBar();
});

function updateFloatingBar() {
  if (isSelectionMode) {
    floatingBar.classList.add('show');
    selectedCountText.innerText = `${selectedIds.size} dipilih`;
    
    // Check if all selected
    const isAllSelected = allImagesData.length > 0 && selectedIds.size === allImagesData.length;
    if (selectAllText) {
      selectAllText.innerText = isAllSelected ? "Batalkan Semua" : "Pilih Semua";
    }

    btnBulkDownload.disabled = selectedIds.size === 0;
    btnBulkDelete.disabled = selectedIds.size === 0;
  } else {
    floatingBar.classList.remove('show');
  }
}

// Bulk Download menggunakan chrome.downloads API dengan custom download subfolder
btnBulkDownload.addEventListener('click', async () => {
  if (selectedIds.size === 0) return;

  const folder = await getDownloadFolder();
  const selectedImages = allImagesData.filter(img => selectedIds.has(img.id));
  let downloaded = 0;

  selectedImages.forEach(imgData => {
    const url = URL.createObjectURL(imgData.blob);
    const filename = folder ? `${folder}/${imgData.name}` : imgData.name;
    chrome.downloads.download({
      url: url,
      filename: filename,
      saveAs: false
    }, () => {
      downloaded++;
      if (downloaded === selectedImages.length) {
        showToast(`${downloaded} gambar didownload ke ${folder}/`);
        toggleSelectionMode(false);
      }
    });
  });
});

// Bulk Delete
btnBulkDelete.addEventListener('click', async () => {
  if (selectedIds.size === 0) return;
  if (!confirm(`Yakin ingin menghapus ${selectedIds.size} gambar yang dipilih secara permanen?`)) return;

  try {
    const idsArray = Array.from(selectedIds);
    await deleteMultipleImagesFromDB(idsArray);

    showToast(`${idsArray.length} gambar dihapus`);
    toggleSelectionMode(false);
  } catch (err) {
    console.error(err);
    showToast("Gagal menghapus beberapa gambar");
  }
});

// --- Utility Functions ---
async function handleCopy(blob) {
  try {
    let copyBlob = blob;
    if (blob.type !== 'image/png') copyBlob = await convertToPng(blob);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': copyBlob })]);
    showToast("Disalin ke clipboard!");
  } catch (err) {
    console.error(err);
    showToast("Gagal menyalin gambar.");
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

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.innerText = message;
  toast.classList.add("show");
  setTimeout(() => { toast.classList.remove("show"); }, 3000);
}