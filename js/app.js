/**
 * Humber PrintConnect - Main Application Script (Vanilla JS)
 *
 * Implements the three connected wireframe screens:
 *   Screen 1: Home (Logo, Find a Printer, Report an Issue, Favorites, Campus Compass)
 *   Screen 2: Find a Printer (Search bar + LRC2 (Library), LRC3 (Library), LRC4, Game Zone)
 *   Screen 3: Printer Availability (individual printers per location with clear status indicators)
 *
 * Preserves all existing features:
 *   - 17 physical printers across 4 locations (LRC2: 4, LRC3: 4, LRC4: 4, Game Zone: 5) in local JSON data
 *   - Dynamic status totals (Total 17, Available, In Use, Out of Order)
 *   - Individual printer details view
 *   - Problem reporting modal with simulated status updates
 *   - Campus Compass external links (Android & iOS) + per-location Get Directions guide
 *   - Favorites toggling and Student Profile view
 */

// --- Persistent Storage Configuration ---
const LEGACY_FAVORITES_STORAGE_KEY = "humber_printconnect_favorites";
const ACCOUNT_STORAGE_PREFIX = "humber_printconnect_account_";
const DEMO_SESSION_STORAGE_KEY = "humber_printconnect_demo_session";

// --- Application State ---
let printers = JSON.parse(JSON.stringify(window.PRINTERS_DATA || []));
const locations = window.LOCATIONS || ["LRC2", "LRC3", "LRC4", "Game Zone"];
const locationNavData = window.LOCATION_NAV_DATA || {};
const DEFAULT_STUDENT_PROFILE = window.STUDENT_PROFILE || {
  name: "Neil Adrian Cabiles",
  initials: "NC",
  avatar: "assets/profile-avatar.jpg",
  studentId: "N01690037",
  campus: "Humber North Campus",
  program: "Multimedia Design and Development"
};
const DEFAULT_OWNER_ID = String(DEFAULT_STUDENT_PROFILE.studentId).trim().toUpperCase();
const demoAccounts = window.DEMO_ACCOUNTS || {
  [DEFAULT_OWNER_ID]: {
    ...DEFAULT_STUDENT_PROFILE,
    defaultFavorites: [],
    defaultReports: []
  },
  "N07180029": {
    name: "Anya Mitchell",
    initials: "AM",
    avatar: "",
    studentId: "N07180029",
    campus: "Humber North Campus",
    program: "Student Demo Account",
    defaultFavorites: [],
    defaultReports: []
  }
};
let activeStudentId = DEFAULT_OWNER_ID;
let studentProfile = { ...DEFAULT_STUDENT_PROFILE };
let isSignedIn = true;
const compassLinks = window.CAMPUS_COMPASS_LINKS || {
  googlePlay: "https://play.google.com/store/apps/details?id=ca.humber.campus",
  appStore: "https://apps.apple.com/ca/app/humber-campus-compass/id1475024419"
};

let favoriteIds = []; // Active student's saved printer IDs (isolated per N Number)
let currentView = "home"; // 'home', 'find', 'availability', 'details', 'favorites', 'profile', 'login'
let previousView = "availability"; // remembers where Details was opened from
let selectedLocationKey = "LRC3"; // 'LRC3', 'LRC4', 'Game Zone'
let selectedPrinterId = "lrc3-01";
let searchQuery = "";
let currentStatusFilter = "All"; // 'All', 'Available', 'In Use', 'Out of Order'
let recentReports = []; // Active student's reported issues (isolated per N Number)

// --- Reusable Inline SVG Icons ---

const ICONS = {
  printer: `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="6 9 6 2 18 2 18 9"></polyline>
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
      <rect x="6" y="14" width="12" height="8"></rect>
    </svg>
  `,
  printerLarge: `
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="6 9 6 2 18 2 18 9"></polyline>
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
      <rect x="6" y="14" width="12" height="8"></rect>
    </svg>
  `,
  warning: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
      <line x1="12" y1="9" x2="12" y2="13"></line>
      <line x1="12" y1="17" x2="12.01" y2="17"></line>
    </svg>
  `,
  star: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
  `,
  starFilled: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
  `,
  starOutlineSmall: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
  `,
  mapPin: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  `,
  library: `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
    </svg>
  `,
  building: `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
      <line x1="9" y1="6" x2="9.01" y2="6"></line>
      <line x1="15" y1="6" x2="15.01" y2="6"></line>
      <line x1="9" y1="10" x2="9.01" y2="10"></line>
      <line x1="15" y1="10" x2="15.01" y2="10"></line>
      <line x1="9" y1="14" x2="9.01" y2="14"></line>
      <line x1="15" y1="14" x2="15.01" y2="14"></line>
      <path d="M9 22v-4h6v4"></path>
    </svg>
  `,
  gamepad: `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="6" y1="12" x2="10" y2="12"></line>
      <line x1="8" y1="10" x2="8" y2="14"></line>
      <line x1="15" y1="13" x2="15.01" y2="13"></line>
      <line x1="18" y1="11" x2="18.01" y2="11"></line>
      <rect x="2" y="6" width="20" height="12" rx="4"></rect>
    </svg>
  `,
  chevronRight: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="9 18 15 12 9 6"></polyline>
    </svg>
  `,
  chevronLeft: `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="15 18 9 12 15 6"></polyline>
    </svg>
  `,
  search: `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  `,
  compassSmall: `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
    </svg>
  `,
  flagSmall: `
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
      <line x1="4" y1="22" x2="4" y2="15"></line>
    </svg>
  `,
  infoSmall: `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
  `,
  signOut: `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
      <polyline points="16 17 21 12 16 7"></polyline>
      <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
  `,
  printerSmall: `
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="6 9 6 2 18 2 18 9"></polyline>
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
      <rect x="6" y="14" width="12" height="8"></rect>
    </svg>
  `,
  fileText: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <polyline points="10 9 9 9 8 9"></polyline>
    </svg>
  `,
  checkCircle: `
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
  `
};

// --- Helper Functions ---

function getLocationIcon(iconType) {
  if (iconType === "library") return ICONS.library;
  if (iconType === "gamepad") return ICONS.gamepad;
  return ICONS.building;
}

function formatJobCount(queueCount) {
  const count = Number(queueCount) || 0;
  return `${count} ${count === 1 ? "job" : "jobs"}`;
}

function getStatusText(status, queueCount) {
  if (status === "Available") {
    return `Available &middot; Queue: ${formatJobCount(queueCount)}`;
  }
  if (status === "In Use") {
    return `In Use &middot; Queue: ${formatJobCount(queueCount)}`;
  }
  return status;
}

function getStatusPlainText(status, queueCount) {
  if (status === "Available") {
    return `Available · Queue: ${formatJobCount(queueCount)}`;
  }
  if (status === "In Use") {
    return `In Use · Queue: ${formatJobCount(queueCount)}`;
  }
  return status;
}

function formatFooterQueue(printer) {
  if (printer.status === "Out of Order") {
    return "Out of Order";
  }
  return `Queue: ${formatJobCount(printer.queueCount)}`;
}

function formatDetailsQueue(printer) {
  if (printer.status === "Out of Order") {
    return "0 jobs (Unavailable)";
  }
  return formatJobCount(printer.queueCount);
}

function getLocationTotalQueue(locPrinters) {
  return locPrinters.reduce((sum, printer) => sum + (Number(printer.queueCount) || 0), 0);
}

function getStatusBadge(status, queueCount) {
  let badgeClass = "badge-available";
  if (status === "In Use") {
    badgeClass = "badge-in-use";
  } else if (status === "Out of Order") {
    badgeClass = "badge-out-of-order";
  }

  return `
    <span class="status-badge ${badgeClass}">
      <span class="status-dot"></span>
      ${getStatusText(status, queueCount)}
    </span>
  `;
}

function getPaperBarClass(level) {
  if (level > 50) return "bar-high";
  if (level > 15) return "bar-mid";
  return "bar-low";
}

function getDashboardStats() {
  const total = printers.length;
  const available = printers.filter(p => p.status === "Available").length;
  const inUse = printers.filter(p => p.status === "In Use").length;
  const outOfOrder = printers.filter(p => p.status === "Out of Order").length;
  return { total, available, inUse, outOfOrder };
}

function showToast(message) {
  const toast = document.getElementById("toast-message");
  if (!toast) return;

  toast.textContent = message;
  toast.style.display = "block";

  setTimeout(() => {
    toast.style.display = "none";
  }, 2800);
}

/**
 * Returns the appropriate official Humber Campus Compass app store URL
 * for iOS (iPhone/iPad) or Android/Desktop.
 */
function getCampusCompassUrl() {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  return isIOS ? compassLinks.appStore : compassLinks.googlePlay;
}

function scrollMainToTop() {
  const mainEl = document.getElementById("app-content");
  if (mainEl) mainEl.scrollTop = 0;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// --- Navigation Functions ---

function navigateToHome() {
  currentView = "home";
  renderApp();
  scrollMainToTop();
}

function navigateToFind(statusFilter) {
  if (statusFilter) {
    currentStatusFilter = statusFilter;
  }
  currentView = "find";
  renderApp();
  scrollMainToTop();
}

function navigateToAvailability(locationKey) {
  selectedLocationKey = locationKey || "LRC3";
  currentView = "availability";
  renderApp();
  scrollMainToTop();
}

function navigateToDetails(printerId, fromView) {
  selectedPrinterId = printerId;
  previousView = fromView || currentView || "availability";
  currentView = "details";
  renderApp();
  scrollMainToTop();
}

function navigateToFavorites() {
  currentView = "favorites";
  renderApp();
  scrollMainToTop();
}

function navigateToProfile() {
  currentView = "profile";
  renderApp();
  scrollMainToTop();
}

function navigateToLogin() {
  currentView = "login";
  renderApp();
  scrollMainToTop();
}

// --- Demo Student Session & Per-Account Isolated Storage (Demonstration Only) ---

function normalizeStudentId(studentId) {
  return String(studentId || "").trim().toUpperCase();
}

function getAccountStorageKey(studentId) {
  return `${ACCOUNT_STORAGE_PREFIX}${normalizeStudentId(studentId)}`;
}

function getProfileInitials(name, explicitInitials) {
  if (explicitInitials) {
    return String(explicitInitials).trim().toUpperCase();
  }
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getBaseProfileForStudentId(studentId) {
  const normalizedId = normalizeStudentId(studentId);
  const preset = demoAccounts[normalizedId];

  if (preset) {
    return {
      name: preset.name,
      initials: getProfileInitials(preset.name, preset.initials),
      avatar: preset.avatar || "",
      studentId: normalizedId,
      campus: preset.campus || "Humber North Campus",
      program: preset.program || "Student Demo Account"
    };
  }

  return {
    name: "Humber Student",
    initials: "HS",
    avatar: "",
    studentId: normalizedId,
    campus: "Humber North Campus",
    program: "Student Demo Account"
  };
}

function sanitizeReports(rawList) {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .filter(item => item && typeof item === "object" && item.printerName && item.issueType)
    .map(item => ({
      printerName: String(item.printerName),
      issueType: String(item.issueType),
      newStatus: String(item.newStatus || "Out of Order")
    }));
}

/**
 * Reads legacy global favorites ONLY for migrating Neil's (DEFAULT_OWNER_ID)
 * existing saved printers into his isolated account record.
 */
function loadLegacyOwnerFavorites() {
  try {
    const stored = window.localStorage.getItem(LEGACY_FAVORITES_STORAGE_KEY);
    if (stored === null) return [];
    const parsed = JSON.parse(stored);
    return sanitizeFavoriteIds(parsed);
  } catch (err) {
    return [];
  }
}

/**
 * Saves an individual student's isolated profile, favorites, and reported issues
 * under a key unique to their Humber N Number. Never stores passwords.
 */
function saveAccountRecord(studentId, profileObj, favList, reportList) {
  const normalizedId = normalizeStudentId(studentId);
  if (!normalizedId) return null;

  const cleanRecord = {
    profile: {
      name: profileObj.name,
      initials: getProfileInitials(profileObj.name, profileObj.initials),
      avatar: profileObj.avatar || "",
      studentId: normalizedId,
      campus: profileObj.campus || "Humber North Campus",
      program: profileObj.program || "Student Demo Account"
    },
    favoriteIds: sanitizeFavoriteIds(favList),
    reports: sanitizeReports(reportList)
  };

  try {
    window.localStorage.setItem(
      getAccountStorageKey(normalizedId),
      JSON.stringify(cleanRecord)
    );
  } catch (err) {
    // Storage unavailable (e.g., restricted private mode); keep in-memory state working
  }

  return cleanRecord;
}

function saveCurrentAccountData() {
  if (!isSignedIn || !activeStudentId || !studentProfile) return;
  const saved = saveAccountRecord(
    activeStudentId,
    studentProfile,
    favoriteIds,
    recentReports
  );
  if (saved) {
    favoriteIds = saved.favoriteIds;
    recentReports = saved.reports;
  }
}

/**
 * Loads (or initializes) the isolated account record for a specific N Number.
 * Preserves Neil's existing legacy saved printers without leaking them to any other account.
 */
function loadAccountForStudentId(studentId) {
  const normalizedId = normalizeStudentId(studentId);
  const baseProfile = getBaseProfileForStudentId(normalizedId);
  const storageKey = getAccountStorageKey(normalizedId);

  let storedRecord = null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw !== null) {
      storedRecord = JSON.parse(raw);
    }
  } catch (err) {
    storedRecord = null;
  }

  if (storedRecord && typeof storedRecord === "object") {
    activeStudentId = normalizedId;
    studentProfile = {
      ...baseProfile,
      ...(storedRecord.profile || {}),
      studentId: normalizedId
    };
    favoriteIds = sanitizeFavoriteIds(storedRecord.favoriteIds);
    recentReports = sanitizeReports(storedRecord.reports);
  } else {
    const preset = demoAccounts[normalizedId];
    const initialFavorites =
      normalizedId === DEFAULT_OWNER_ID
        ? loadLegacyOwnerFavorites()
        : sanitizeFavoriteIds(preset ? preset.defaultFavorites : []);
    const initialReports = sanitizeReports(preset ? preset.defaultReports : []);

    activeStudentId = normalizedId;
    studentProfile = baseProfile;
    favoriteIds = initialFavorites;
    recentReports = initialReports;

    // Persist the initialized isolated record immediately
    saveAccountRecord(normalizedId, studentProfile, favoriteIds, recentReports);
  }

  isSignedIn = true;
  syncPrintersFavoriteState();
}

function clearActiveAccountMemory() {
  isSignedIn = false;
  activeStudentId = "";
  studentProfile = null;
  favoriteIds = [];
  recentReports = [];
  syncPrintersFavoriteState();
}

function saveDemoSession() {
  try {
    window.sessionStorage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({
        isSignedIn,
        studentId: isSignedIn ? activeStudentId : ""
      })
    );
  } catch (err) {
    // Session storage unavailable; keep in-memory state working
  }
}

function initDemoSession() {
  let savedSession = null;
  try {
    const raw = window.sessionStorage.getItem(DEMO_SESSION_STORAGE_KEY);
    if (raw) {
      savedSession = JSON.parse(raw);
    }
  } catch (err) {
    savedSession = null;
  }

  if (savedSession && typeof savedSession.isSignedIn === "boolean") {
    if (!savedSession.isSignedIn) {
      clearActiveAccountMemory();
      currentView = "login";
      return;
    }

    const sessionStudentId = normalizeStudentId(
      savedSession.studentId || (savedSession.profile && savedSession.profile.studentId)
    );
    if (sessionStudentId) {
      loadAccountForStudentId(sessionStudentId);
      return;
    }
  }

  // Default signed-in student on first load
  loadAccountForStudentId(DEFAULT_OWNER_ID);
  saveDemoSession();
}

// --- Persistent Favorites Helpers (Per-Account Isolated localStorage) ---

/**
 * Returns a deduplicated list containing only valid, existing printer IDs.
 */
function sanitizeFavoriteIds(rawList) {
  if (!Array.isArray(rawList)) return [];
  const validIds = new Set(printers.map(p => p.id));
  const uniqueCleanIds = [];
  const seen = new Set();

  rawList.forEach(item => {
    if (typeof item === "string" && validIds.has(item) && !seen.has(item)) {
      seen.add(item);
      uniqueCleanIds.push(item);
    }
  });

  return uniqueCleanIds;
}

/**
 * Synchronizes each printer object's isFavorite flag with the active account's favoriteIds array.
 */
function syncPrintersFavoriteState() {
  const favSet = new Set(favoriteIds);
  printers.forEach(printer => {
    printer.isFavorite = favSet.has(printer.id);
  });
}

function toggleFavorite(printerId) {
  if (!isSignedIn || !activeStudentId) return;

  const target = printers.find(p => p.id === printerId);
  if (!target) return;

  const isAlreadyFavorite = favoriteIds.includes(printerId);

  if (isAlreadyFavorite) {
    favoriteIds = favoriteIds.filter(id => id !== printerId);
  } else {
    favoriteIds = [...favoriteIds, printerId];
  }

  saveCurrentAccountData();
  syncPrintersFavoriteState();

  showToast(
    target.isFavorite
      ? `Added ${target.name} to Favorites`
      : `Removed ${target.name} from Favorites`
  );
  renderApp();
}

// --- Header & Bottom Nav Synchronization ---

function updateHeader(title, backConfig) {
  const titleEl = document.getElementById("header-screen-title");
  const leftSlot = document.getElementById("header-left-slot");

  if (titleEl) {
    titleEl.textContent = title;
  }

  if (leftSlot) {
    if (backConfig) {
      leftSlot.innerHTML = `
        <button type="button" id="header-back-btn" class="header-back-btn">
          ${ICONS.chevronLeft}
          <span>${backConfig.label}</span>
        </button>
      `;
      const backBtn = document.getElementById("header-back-btn");
      if (backBtn) {
        backBtn.addEventListener("click", backConfig.onClick);
      }
    } else {
      leftSlot.innerHTML = `<span class="brand-badge">Humber North</span>`;
    }
  }
}

function updateBottomNav() {
  const bottomNav = document.querySelector(".bottom-nav");
  if (bottomNav) {
    bottomNav.style.display = currentView === "login" ? "none" : "";
  }

  const homeIndicator = document.getElementById("ios-home-indicator");
  if (homeIndicator) {
    homeIndicator.classList.toggle("is-login-view", currentView === "login");
  }

  const homeBtn = document.getElementById("nav-home-btn");
  const printersBtn = document.getElementById("nav-printers-btn");
  const mapBtn = document.getElementById("nav-map-btn");
  const profileBtn = document.getElementById("nav-profile-btn");

  if (homeBtn) {
    homeBtn.classList.toggle("active", currentView === "home" || currentView === "favorites");
  }
  if (printersBtn) {
    printersBtn.classList.toggle(
      "active",
      currentView === "find" || currentView === "availability" || currentView === "details"
    );
  }
  if (mapBtn) {
    mapBtn.classList.remove("active");
  }
  if (profileBtn) {
    profileBtn.classList.toggle("active", currentView === "profile");
  }
}

// --- Main Render Dispatcher ---

function renderApp() {
  const container = document.getElementById("app-content");
  if (!container) return;

  updateBottomNav();

  if (currentView === "home") {
    updateHeader("Humber PrintConnect", null);
    container.innerHTML = renderHomeScreen();
    attachHomeEvents();
  } else if (currentView === "find") {
    updateHeader("Find a Printer", { label: "Home", onClick: navigateToHome });
    container.innerHTML = renderFindScreen();
    attachFindEvents();
  } else if (currentView === "availability") {
    const locMeta = locationNavData[selectedLocationKey];
    const headerTitle = locMeta ? locMeta.displayLabel : selectedLocationKey;
    updateHeader(headerTitle, {
      label: "Find a Printer",
      onClick: () => navigateToFind()
    });
    container.innerHTML = renderAvailabilityScreen(selectedLocationKey);
    attachAvailabilityEvents();
  } else if (currentView === "details") {
    const printer = printers.find(p => p.id === selectedPrinterId) || printers[0];
    const backLabel =
      previousView === "favorites"
        ? "Favorites"
        : previousView === "find"
        ? "Find a Printer"
        : printer.locationLabel;

    updateHeader(printer.name, {
      label: backLabel,
      onClick: () => {
        if (previousView === "favorites") {
          navigateToFavorites();
        } else if (previousView === "find") {
          navigateToFind();
        } else {
          navigateToAvailability(printer.locationKey);
        }
      }
    });
    container.innerHTML = renderDetailsScreen(printer);
    attachDetailsEvents();
  } else if (currentView === "favorites") {
    updateHeader("Favorites", { label: "Home", onClick: navigateToHome });
    container.innerHTML = renderFavoritesScreen();
    attachFavoritesEvents();
  } else if (currentView === "profile") {
    updateHeader("Profile", { label: "Home", onClick: navigateToHome });
    container.innerHTML = renderProfileScreen();
    attachProfileEvents();
  } else if (currentView === "login") {
    updateHeader("Humber PrintConnect", null);
    container.innerHTML = renderLoginScreen();
    attachLoginEvents();
  }
}

// ==========================================================================
// SCREEN 1: HOME (Matches Sketch 1)
// ==========================================================================

function renderHomeScreen() {
  const stats = getDashboardStats();
  const favCount = printers.filter(p => p.isFavorite).length;
  const compassUrl = getCampusCompassUrl();

  return `
    <!-- Hero Logo / Title Card (Wireframe Screen 1 Top Box) -->
    <section class="home-hero-card">
      <div class="home-logo-icon" aria-hidden="true">
        ${ICONS.printerLarge}
      </div>
      <h2 class="home-hero-title">Humber PrintConnect</h2>
      <p class="home-hero-subtitle">Check campus printer status before you walk</p>
    </section>

    <!-- Dynamic Campus Printer Status Summary (Preserved Dashboard Metrics) -->
    <section class="stats-section" aria-label="Printer Status Summary">
      <div class="stats-section-title">Campus Printer Overview (${stats.total} Printers)</div>
      <div class="stats-grid">
        <div class="stat-card total" data-home-stat="All">
          <div class="stat-number">${stats.total}</div>
          <div class="stat-label">Total</div>
        </div>
        <div class="stat-card available" data-home-stat="Available">
          <div class="stat-number">${stats.available}</div>
          <div class="stat-label">Available</div>
        </div>
        <div class="stat-card in-use" data-home-stat="In Use">
          <div class="stat-number">${stats.inUse}</div>
          <div class="stat-label">In Use</div>
        </div>
        <div class="stat-card out" data-home-stat="Out of Order">
          <div class="stat-number">${stats.outOfOrder}</div>
          <div class="stat-label">Out of Order</div>
        </div>
      </div>
    </section>

    <!-- Four Primary Navigation Cards (Matches Wireframe Screen 1) -->
    <section class="menu-card-list" aria-label="Main Menu">
      <!-- 1. Find a Printer -->
      <button type="button" id="home-find-btn" class="menu-action-card">
        <div class="menu-card-left">
          <div class="menu-card-icon">
            ${ICONS.printer}
          </div>
          <div class="menu-card-text">
            <span class="menu-card-title">Find a Printer</span>
            <span class="menu-card-sub">Browse LRC2, LRC3, LRC4 &amp; Game Zone (${stats.total} printers)</span>
          </div>
        </div>
        <span class="menu-card-chevron">${ICONS.chevronRight}</span>
      </button>

      <!-- 2. Report an Issue -->
      <button type="button" id="home-report-btn" class="menu-action-card">
        <div class="menu-card-left">
          <div class="menu-card-icon icon-warning">
            ${ICONS.warning}
          </div>
          <div class="menu-card-text">
            <span class="menu-card-title">Report an Issue</span>
            <span class="menu-card-sub">Flag a paper jam, empty tray, or error</span>
          </div>
        </div>
        <span class="menu-card-chevron">${ICONS.chevronRight}</span>
      </button>

      <!-- 3. Favorites -->
      <button type="button" id="home-favorites-btn" class="menu-action-card">
        <div class="menu-card-left">
          <div class="menu-card-icon icon-star">
            ${ICONS.star}
          </div>
          <div class="menu-card-text">
            <span class="menu-card-title">Favorites</span>
            <span class="menu-card-sub">${favCount} saved ${favCount === 1 ? "printer" : "printers"} for quick access</span>
          </div>
        </div>
        <span class="menu-card-chevron">${ICONS.chevronRight}</span>
      </button>

      <!-- 4. Campus Compass (External Link to Official App Listing) -->
      <a href="${compassUrl}" target="_blank" rel="noopener noreferrer" id="home-compass-link" class="menu-action-card">
        <div class="menu-card-left">
          <div class="menu-card-icon icon-compass">
            ${ICONS.mapPin}
          </div>
          <div class="menu-card-text">
            <span class="menu-card-title">Campus Compass</span>
            <span class="menu-card-sub">Open Humber's official walking directions app</span>
          </div>
        </div>
        <span class="menu-card-chevron">${ICONS.chevronRight}</span>
      </a>
    </section>

    <!-- Prototype Disclaimer -->
    <div class="prototype-notice">
      ${ICONS.infoSmall}
      <span><strong>Prototype Notice:</strong> All printer statuses and queue figures are simulated local JSON data for evaluation and are not connected live to Humber College systems.</span>
    </div>
  `;
}

function attachHomeEvents() {
  const findBtn = document.getElementById("home-find-btn");
  if (findBtn) {
    findBtn.addEventListener("click", () => {
      currentStatusFilter = "All";
      searchQuery = "";
      navigateToFind("All");
    });
  }

  const reportBtn = document.getElementById("home-report-btn");
  if (reportBtn) {
    reportBtn.addEventListener("click", () => openReportModal(printers[0].id));
  }

  const favBtn = document.getElementById("home-favorites-btn");
  if (favBtn) {
    favBtn.addEventListener("click", navigateToFavorites);
  }

  document.querySelectorAll("[data-home-stat]").forEach(card => {
    card.addEventListener("click", () => {
      const filterVal = card.getAttribute("data-home-stat") || "All";
      searchQuery = "";
      navigateToFind(filterVal);
    });
  });
}

// ==========================================================================
// SCREEN 2: FIND A PRINTER (Matches Sketch 2)
// ==========================================================================

function renderFindScreen() {
  return `
    <!-- Search Bar (Matches Sketch 2 Top Input) -->
    <div class="search-bar-wrapper">
      <span class="search-bar-icon">${ICONS.search}</span>
      <input
        type="text"
        id="find-search-input"
        class="search-input"
        placeholder="Search locations or printers..."
        value="${escapeHtml(searchQuery)}"
        autocomplete="off"
      />
      <button
        type="button"
        id="find-search-clear"
        class="search-clear-btn"
        style="display: ${searchQuery ? "flex" : "none"};"
        aria-label="Clear search"
      >&times;</button>
    </div>

    <!-- Status Filter Pills (Preserves Existing Status Filtering) -->
    <div class="filter-pills" role="group" aria-label="Filter by printer status">
      <button type="button" class="pill-btn ${currentStatusFilter === "All" ? "active" : ""}" data-find-status="All">
        All (${printers.length})
      </button>
      <button type="button" class="pill-btn ${currentStatusFilter === "Available" ? "active" : ""}" data-find-status="Available">
        Available
      </button>
      <button type="button" class="pill-btn ${currentStatusFilter === "In Use" ? "active" : ""}" data-find-status="In Use">
        In Use
      </button>
      <button type="button" class="pill-btn ${currentStatusFilter === "Out of Order" ? "active" : ""}" data-find-status="Out of Order">
        Out of Order
      </button>
    </div>

    <!-- Dynamic Location Cards & Search Results Container -->
    <div id="find-results-container">
      ${renderFindResultsHtml()}
    </div>
  `;
}

function renderFindResultsHtml() {
  const query = searchQuery.trim().toLowerCase();

  // Filter locations that match query and have matching printers under current status filter
  const matchingLocations = locations.filter(locKey => {
    const locMeta = locationNavData[locKey];
    const locPrinters = printers.filter(p => p.locationKey === locKey);
    const statusMatchedPrinters = locPrinters.filter(
      p => currentStatusFilter === "All" || p.status === currentStatusFilter
    );

    if (statusMatchedPrinters.length === 0) return false;
    if (!query) return true;

    const locationTextMatch =
      locKey.toLowerCase().includes(query) ||
      (locMeta && locMeta.displayLabel.toLowerCase().includes(query)) ||
      (locMeta && locMeta.name.toLowerCase().includes(query)) ||
      (locMeta && locMeta.room.toLowerCase().includes(query));

    const printerTextMatch = statusMatchedPrinters.some(
      p =>
        p.name.toLowerCase().includes(query) ||
        p.shortName.toLowerCase().includes(query) ||
        p.status.toLowerCase().includes(query) ||
        p.printerType.toLowerCase().includes(query) ||
        p.features.some(f => f.toLowerCase().includes(query))
    );

    return locationTextMatch || printerTextMatch;
  });

  // If user is actively typing a query or filtering by a specific status, also find direct printer matches
  const directPrinterMatches =
    query || currentStatusFilter !== "All"
      ? printers.filter(p => {
          const matchesStatus =
            currentStatusFilter === "All" || p.status === currentStatusFilter;
          if (!matchesStatus) return false;
          if (!query) return true;
          return (
            p.name.toLowerCase().includes(query) ||
            p.shortName.toLowerCase().includes(query) ||
            p.locationLabel.toLowerCase().includes(query) ||
            p.room.toLowerCase().includes(query) ||
            p.status.toLowerCase().includes(query) ||
            p.printerType.toLowerCase().includes(query) ||
            p.features.some(f => f.toLowerCase().includes(query))
          );
        })
      : [];

  if (matchingLocations.length === 0) {
    return `
      <div class="empty-state-box">
        <p>No locations or printers match "${escapeHtml(searchQuery || currentStatusFilter)}".</p>
        <button type="button" id="btn-reset-find-filters" class="btn-secondary">Reset Search &amp; Filters</button>
      </div>
    `;
  }

  return `
    <!-- Campus Locations Directory (LRC2, LRC3, LRC4, Game Zone) -->
    <section class="location-card-list" aria-label="Printer Locations">
      ${matchingLocations
        .map(locKey => {
          const meta = locationNavData[locKey];
          const locPrinters = printers.filter(p => p.locationKey === locKey);
          const availCount = locPrinters.filter(p => p.status === "Available").length;
          const inUseCount = locPrinters.filter(p => p.status === "In Use").length;
          const outCount = locPrinters.filter(p => p.status === "Out of Order").length;
          const totalQueue = getLocationTotalQueue(locPrinters);
          const metaSubline = meta.floor ? `${meta.building} &bull; ${meta.floor}` : meta.building;
          const footerLabel = meta.room
            ? `Room ${meta.room} &bull; ${locPrinters.length} Printers`
            : `${locPrinters.length} Printers`;

          return `
            <article class="location-select-card">
              <button type="button" class="location-card-main" data-open-location="${locKey}">
                <div class="location-card-left">
                  <div class="location-card-icon">
                    ${getLocationIcon(meta.iconType)}
                  </div>
                  <div class="location-card-info">
                    <span class="location-card-name">${meta.displayLabel}</span>
                    <span class="location-card-meta">${metaSubline}</span>
                    <div class="location-status-pills">
                      ${availCount > 0 ? `<span class="mini-status-tag avail">${availCount} Available</span>` : ""}
                      ${inUseCount > 0 ? `<span class="mini-status-tag inuse">${inUseCount} In Use</span>` : ""}
                      ${outCount > 0 ? `<span class="mini-status-tag out">${outCount} Out of Order</span>` : ""}
                      <span class="mini-status-tag queue">${totalQueue} ${totalQueue === 1 ? "Job Waiting" : "Jobs Waiting"}</span>
                    </div>
                  </div>
                </div>
                <span class="menu-card-chevron">${ICONS.chevronRight}</span>
              </button>

              <div class="location-card-footer">
                <span class="location-room-label">${footerLabel}</span>
                <button type="button" class="btn-get-directions" data-compass-loc="${locKey}">
                  ${ICONS.compassSmall}
                  Get Directions
                </button>
              </div>
            </article>
          `;
        })
        .join("")}
    </section>

    ${
      directPrinterMatches.length > 0 && (query || currentStatusFilter !== "All")
        ? `
      <div class="section-heading-row" style="margin-top: 16px; margin-bottom: 8px;">
        <h3 class="section-heading">Matching Printers</h3>
        <span class="section-count">${directPrinterMatches.length} found</span>
      </div>
      <div class="availability-list">
        ${directPrinterMatches.map(p => renderPrinterCardHtml(p, true)).join("")}
      </div>
    `
        : ""
    }
  `;
}

function attachFindEvents() {
  const searchInput = document.getElementById("find-search-input");
  const clearBtn = document.getElementById("find-search-clear");

  if (searchInput) {
    searchInput.addEventListener("input", e => {
      searchQuery = e.target.value;
      if (clearBtn) {
        clearBtn.style.display = searchQuery ? "flex" : "none";
      }
      refreshFindResultsOnly();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      searchQuery = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      clearBtn.style.display = "none";
      refreshFindResultsOnly();
    });
  }

  document.querySelectorAll("[data-find-status]").forEach(btn => {
    btn.addEventListener("click", () => {
      currentStatusFilter = btn.getAttribute("data-find-status") || "All";
      document.querySelectorAll("[data-find-status]").forEach(b => {
        b.classList.toggle("active", b.getAttribute("data-find-status") === currentStatusFilter);
      });
      refreshFindResultsOnly();
    });
  });

  bindFindResultsEvents();
}

function refreshFindResultsOnly() {
  const resultsContainer = document.getElementById("find-results-container");
  if (!resultsContainer) return;
  resultsContainer.innerHTML = renderFindResultsHtml();
  bindFindResultsEvents();
}

function bindFindResultsEvents() {
  document.querySelectorAll("[data-open-location]").forEach(btn => {
    btn.addEventListener("click", () => {
      const locKey = btn.getAttribute("data-open-location");
      if (locKey) navigateToAvailability(locKey);
    });
  });

  document.querySelectorAll("[data-compass-loc]").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const locKey = btn.getAttribute("data-compass-loc");
      openCampusCompassModal(locKey);
    });
  });

  const resetBtn = document.getElementById("btn-reset-find-filters");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      searchQuery = "";
      currentStatusFilter = "All";
      renderApp();
    });
  }

  // Bind any direct matching printer cards shown in search results
  bindPrinterCardEvents("find");
}

// ==========================================================================
// SCREEN 3: PRINTER AVAILABILITY (Matches Sketch 3)
// ==========================================================================

function renderAvailabilityScreen(locationKey) {
  const locMeta = locationNavData[locationKey];
  const locPrinters = printers.filter(p => p.locationKey === locationKey);
  const totalQueue = getLocationTotalQueue(locPrinters);

  const subbarRoomText =
    locMeta && locMeta.floor && locMeta.room
      ? `${locMeta.floor} &bull; Room ${locMeta.room}`
      : "Library Printer Station";

  return `
    <!-- Compact Location Context Bar with Get Directions -->
    <div class="location-subbar">
      <div class="location-subbar-text">
        <span class="location-subbar-building">${locMeta ? locMeta.building : locationKey}</span>
        <span class="location-subbar-room">${subbarRoomText}</span>
      </div>
      <button type="button" class="btn-get-directions" data-compass-loc="${locationKey}">
        ${ICONS.compassSmall}
        Get Directions
      </button>
    </div>

    <!-- Section Title -->
    <div class="section-heading-row">
      <h2 class="section-heading">Printer Availability</h2>
      <span class="section-count">${locPrinters.length} printers &bull; ${totalQueue} ${totalQueue === 1 ? "job" : "jobs"} waiting</span>
    </div>

    <!-- Stacked Printer Cards for Selected Location -->
    <section class="availability-list" aria-label="Printers at ${locMeta ? locMeta.displayLabel : locationKey}">
      ${locPrinters.map(printer => renderPrinterCardHtml(printer, false)).join("")}
    </section>

    <!-- Prototype Notice -->
    <div class="prototype-notice">
      ${ICONS.infoSmall}
      <span>Simulated status and queue figures. Tap any printer to inspect paper level, jobs waiting, or report a problem.</span>
    </div>
  `;
}

/**
 * Shared Printer Availability Card HTML (Matches Sketch 3 design)
 * @param {object} printer - Printer object from local JSON data
 * @param {boolean} showLocationPrefix - True on Favorites / Search results, False inside Screen 3 (shows "Printer 1", "Printer 2", "Printer 3")
 */
function renderPrinterCardHtml(printer, showLocationPrefix) {
  const displayTitle = showLocationPrefix ? printer.name : printer.shortName;
  const locationDetail = showLocationPrefix
    ? `${printer.locationName} &bull; ${printer.room}`
    : printer.room;

  return `
    <article class="printer-avail-card" id="card-${printer.id}">
      <div class="printer-avail-top" data-open-details="${printer.id}">
        <div class="printer-avail-left">
          <div class="printer-avail-icon" aria-hidden="true">
            ${ICONS.printer}
          </div>
          <div class="printer-avail-info">
            <h3 class="printer-avail-name">${displayTitle}</h3>
            ${getStatusBadge(printer.status, printer.queueCount)}
            <span class="printer-avail-sub">${locationDetail}</span>
          </div>
        </div>

        <div class="printer-avail-right">
          <button
            type="button"
            class="btn-fav-toggle ${printer.isFavorite ? "is-favorite" : ""}"
            data-toggle-fav="${printer.id}"
            aria-label="${printer.isFavorite ? "Remove from Favorites" : "Add to Favorites"}"
            title="${printer.isFavorite ? "Remove from Favorites" : "Save to Favorites"}"
          >
            ${printer.isFavorite ? ICONS.starFilled : ICONS.starOutlineSmall}
          </button>
          <span class="menu-card-chevron">${ICONS.chevronRight}</span>
        </div>
      </div>

      <div class="printer-avail-footer">
        <span class="printer-quick-meta">Paper: ${printer.paperLevel}% &bull; ${formatFooterQueue(printer)}</span>
        <div class="printer-card-btns">
          <button type="button" class="btn-card-report" data-report-printer="${printer.id}">
            ${ICONS.flagSmall}
            Report
          </button>
          <button type="button" class="btn-card-details" data-open-details="${printer.id}">
            Details
          </button>
        </div>
      </div>
    </article>
  `;
}

function attachAvailabilityEvents() {
  document.querySelectorAll("[data-compass-loc]").forEach(btn => {
    btn.addEventListener("click", () => {
      const locKey = btn.getAttribute("data-compass-loc");
      openCampusCompassModal(locKey);
    });
  });

  bindPrinterCardEvents("availability");
}

function bindPrinterCardEvents(sourceView) {
  document.querySelectorAll("[data-open-details]").forEach(el => {
    el.addEventListener("click", () => {
      const pId = el.getAttribute("data-open-details");
      if (pId) navigateToDetails(pId, sourceView);
    });
  });

  document.querySelectorAll("[data-toggle-fav]").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const pId = btn.getAttribute("data-toggle-fav");
      if (pId) toggleFavorite(pId);
    });
  });

  document.querySelectorAll("[data-report-printer]").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const pId = btn.getAttribute("data-report-printer");
      openReportModal(pId);
    });
  });
}

// ==========================================================================
// PRINTER DETAILS VIEW (Preserved Individual Details Functionality)
// ==========================================================================

function isPrinterPrintable(printer) {
  return Boolean(printer && printer.status === "Available");
}

function renderDetailsScreen(printer) {
  const canPrint = isPrinterPrintable(printer);

  return `
    <div class="details-view">
      <!-- Details Header Card -->
      <div class="details-header-card">
        <div>
          <h2 class="details-printer-name">${printer.name}</h2>
          <p class="details-location-sub">${printer.locationName}</p>
          <div style="margin-top: 8px;">
            ${getStatusBadge(printer.status, printer.queueCount)}
          </div>
        </div>
        <button
          type="button"
          class="btn-fav-toggle ${printer.isFavorite ? "is-favorite" : ""}"
          data-details-fav="${printer.id}"
          aria-label="${printer.isFavorite ? "Remove from Favorites" : "Add to Favorites"}"
        >
          ${printer.isFavorite ? ICONS.starFilled : ICONS.starOutlineSmall}
        </button>
      </div>

      <!-- Physical Location & Get Directions -->
      <div class="details-section-card">
        <div class="details-card-header-row">
          <h3 class="details-card-title">Location &amp; Station</h3>
          <button type="button" class="btn-get-directions" data-compass-loc="${printer.locationKey}">
            ${ICONS.compassSmall}
            Get Directions
          </button>
        </div>
        <div class="details-info-table">
          <div class="info-row">
            <span class="info-label">Location</span>
            <span class="info-value">${printer.locationLabel}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Building</span>
            <span class="info-value">${printer.building}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Floor</span>
            <span class="info-value">${printer.floor || "Not specified"}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Room / Station</span>
            <span class="info-value">${printer.room || "Not specified"}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Printer Model</span>
            <span class="info-value">${printer.printerType}</span>
          </div>
        </div>
      </div>

      <!-- Simulated Status & Queue -->
      <div class="details-section-card">
        <h3 class="details-card-title">Simulated Status &amp; Queue</h3>
        <div class="details-info-table">
          <div class="info-row">
            <span class="info-label">Operating Status</span>
            <span class="info-value">${printer.status}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Paper Tray Level</span>
            <span class="info-value">${printer.paperStatus}</span>
          </div>
          <div class="paper-progress-track">
            <div class="paper-progress-bar ${getPaperBarClass(printer.paperLevel)}" style="width: ${printer.paperLevel}%"></div>
          </div>
          <div class="info-row">
            <span class="info-label">Queue Size</span>
            <span class="info-value">${formatDetailsQueue(printer)}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Last Issue Reported</span>
            <span class="info-value">${printer.lastReportedIssue}</span>
          </div>
        </div>
      </div>

      <!-- Capabilities -->
      <div class="details-section-card">
        <h3 class="details-card-title">Printer Capabilities</h3>
        <div class="features-grid">
          ${printer.features.map(feat => `<span class="feature-pill">${feat}</span>`).join("")}
        </div>
      </div>

      <!-- Notes -->
      <div class="details-section-card">
        <h3 class="details-card-title">Operational Notes</h3>
        <div class="status-notes-box">${printer.notes}</div>
      </div>

      <!-- Print Document Button (Enabled only when Available) -->
      <div class="btn-print-wrap">
        <button
          type="button"
          id="btn-details-print"
          class="btn-print-document"
          data-printer-id="${printer.id}"
          ${canPrint ? "" : 'disabled aria-disabled="true"'}
        >
          ${ICONS.printerSmall}
          <span>Print Document</span>
        </button>
        ${
          canPrint
            ? ""
            : `<p class="print-disabled-note">Printing is unavailable while this printer is ${escapeHtml(printer.status)}.</p>`
        }
      </div>

      <!-- Prominent Report Button -->
      <button type="button" id="btn-details-report" class="btn-report-prominent" data-printer-id="${printer.id}">
        ${ICONS.flagSmall}
        Report an Issue with ${printer.name}
      </button>

      <!-- Prototype Disclaimer -->
      <div class="prototype-notice">
        ${ICONS.infoSmall}
        <span><strong>Prototype Notice:</strong> Printer status, paper level, and queue size are simulated local JSON data and are not connected live to Humber systems.</span>
      </div>
    </div>
  `;
}

function attachDetailsEvents() {
  document.querySelectorAll("[data-compass-loc]").forEach(btn => {
    btn.addEventListener("click", () => {
      const locKey = btn.getAttribute("data-compass-loc");
      openCampusCompassModal(locKey);
    });
  });

  const favBtn = document.querySelector("[data-details-fav]");
  if (favBtn) {
    favBtn.addEventListener("click", () => {
      const pId = favBtn.getAttribute("data-details-fav");
      if (pId) toggleFavorite(pId);
    });
  }

  const printBtn = document.getElementById("btn-details-print");
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      const pId = printBtn.getAttribute("data-printer-id");
      const target = printers.find(p => p.id === pId);
      if (isPrinterPrintable(target)) {
        openPrintModal(target.id);
      }
    });
  }

  const reportBtn = document.getElementById("btn-details-report");
  if (reportBtn) {
    reportBtn.addEventListener("click", () => {
      const pId = reportBtn.getAttribute("data-printer-id");
      openReportModal(pId);
    });
  }
}

// ==========================================================================
// FAVORITES VIEW (Connected from Home Screen)
// ==========================================================================

function renderFavoritesScreen() {
  // Restore saved printers in saved order using persisted unique printer IDs
  const favoritePrinters = favoriteIds
    .map(id => printers.find(p => p.id === id))
    .filter(Boolean);

  if (favoritePrinters.length === 0) {
    return `
      <div class="empty-state-box">
        <div style="color: var(--color-gray-400);">${ICONS.star}</div>
        <p><strong>No Favorite Printers Yet</strong></p>
        <p>Tap the star icon on any printer in LRC2, LRC3, LRC4, or Game Zone to save it here permanently.</p>
        <button type="button" id="btn-fav-browse" class="btn-primary">Find a Printer</button>
      </div>
    `;
  }

  return `
    <div class="section-heading-row">
      <h2 class="section-heading">Saved Printers</h2>
      <span class="section-count">${favoritePrinters.length} saved</span>
    </div>

    <div class="availability-list">
      ${favoritePrinters.map(p => renderPrinterCardHtml(p, true)).join("")}
    </div>

    <div class="prototype-notice">
      ${ICONS.infoSmall}
      <span>Favorites are saved locally in your browser. Printer statuses and queue sizes are simulated prototype data.</span>
    </div>
  `;
}

function attachFavoritesEvents() {
  const browseBtn = document.getElementById("btn-fav-browse");
  if (browseBtn) {
    browseBtn.addEventListener("click", () => navigateToFind("All"));
  }
  bindPrinterCardEvents("favorites");
}

// ==========================================================================
// PROFILE VIEW (Connected from Bottom Nav Profile Tab)
// ==========================================================================

function renderProfileScreen() {
  if (!isSignedIn || !studentProfile) {
    return renderLoginScreen();
  }

  const favCount = favoriteIds.length;
  const initials = getProfileInitials(studentProfile.name, studentProfile.initials);

  const avatarContent = studentProfile.avatar
    ? `<img src="${studentProfile.avatar}" alt="${escapeHtml(studentProfile.name)}" class="profile-avatar-img" />`
    : escapeHtml(initials);

  return `
    <div class="profile-card">
      <div class="profile-avatar">${avatarContent}</div>
      <div>
        <div class="profile-name">${escapeHtml(studentProfile.name)}</div>
        <div class="profile-meta">${escapeHtml(studentProfile.program)}</div>
        <div class="profile-meta">${escapeHtml(studentProfile.campus)} &bull; ID: ${escapeHtml(studentProfile.studentId)}</div>
      </div>
    </div>

    <div class="details-section-card">
      <h3 class="details-card-title">My PrintConnect Activity</h3>
      <div class="details-info-table">
        <div class="info-row">
          <span class="info-label">Saved Favorite Printers</span>
          <span class="info-value">${favCount}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Issues Reported (This Session)</span>
          <span class="info-value">${recentReports.length}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Default Campus</span>
          <span class="info-value">North Campus</span>
        </div>
      </div>
    </div>

    ${
      recentReports.length > 0
        ? `
      <div class="details-section-card">
        <h3 class="details-card-title">Recent Reports Submitted</h3>
        <div class="details-info-table">
          ${recentReports
            .map(
              rep => `
            <div class="info-row">
              <span class="info-label">${escapeHtml(rep.printerName)}</span>
              <span class="info-value">${escapeHtml(rep.issueType)} (${escapeHtml(rep.newStatus)})</span>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `
        : ""
    }

    <button type="button" id="btn-profile-favorites" class="menu-action-card">
      <div class="menu-card-left">
        <div class="menu-card-icon icon-star">${ICONS.star}</div>
        <div class="menu-card-text">
          <span class="menu-card-title">View My Favorites</span>
          <span class="menu-card-sub">${favCount} saved ${favCount === 1 ? "printer" : "printers"}</span>
        </div>
      </div>
      <span class="menu-card-chevron">${ICONS.chevronRight}</span>
    </button>

    <div class="prototype-notice">
      ${ICONS.infoSmall}
      <span><strong>Student Prototype:</strong> Profile details and printer data are local JSON placeholders. Not connected to Humber College systems.</span>
    </div>

    <button type="button" id="btn-profile-signout" class="btn-signout">
      ${ICONS.signOut}
      <span>Sign Out</span>
    </button>
  `;
}

function attachProfileEvents() {
  const favBtn = document.getElementById("btn-profile-favorites");
  if (favBtn) {
    favBtn.addEventListener("click", navigateToFavorites);
  }

  const signOutBtn = document.getElementById("btn-profile-signout");
  if (signOutBtn) {
    signOutBtn.addEventListener("click", openSignOutModal);
  }
}

// ==========================================================================
// SIGN OUT CONFIRMATION & DEMO STUDENT LOGIN SCREEN
// ==========================================================================

function openSignOutModal() {
  const modal = document.getElementById("signout-modal");
  if (modal) {
    modal.style.display = "flex";
  }
}

function closeSignOutModal() {
  const modal = document.getElementById("signout-modal");
  if (modal) {
    modal.style.display = "none";
  }
}

function confirmSignOut() {
  closeSignOutModal();
  clearActiveAccountMemory();
  saveDemoSession();
  showToast("Signed out of PrintConnect");
  navigateToLogin();
}

function renderLoginScreen() {
  return `
    <div class="login-view">
      <!-- Humber PrintConnect Branding Card -->
      <section class="home-hero-card">
        <div class="home-logo-icon" aria-hidden="true">
          ${ICONS.printerLarge}
        </div>
        <h2 class="home-hero-title">Humber PrintConnect</h2>
        <p class="home-hero-subtitle">North Campus Printer Finder &middot; Student Demo Sign In</p>
      </section>

      <!-- Simulated Demo Student Login Form -->
      <section class="login-form-card" aria-label="Demo Student Sign In">
        <div class="login-card-header">
          <h3 class="login-card-title">Student Sign In</h3>
          <p class="login-card-sub">Sign in with a Humber N number and demo password.</p>
        </div>

        <form id="demo-login-form" novalidate>
          <div class="modal-field">
            <label class="modal-label" for="login-student-id">Humber N Number</label>
            <input
              type="text"
              id="login-student-id"
              class="login-input"
              placeholder="e.g., N00000000"
              autocomplete="off"
              required
            />
          </div>

          <div class="modal-field">
            <label class="modal-label" for="login-password">Password</label>
            <div class="password-input-wrapper">
              <input
                type="password"
                id="login-password"
                class="login-input login-password-input"
                placeholder="Enter demo password"
                autocomplete="off"
                required
              />
              <button
                type="button"
                id="toggle-password-btn"
                class="btn-toggle-password"
                aria-label="Show password"
                aria-pressed="false"
              >
                Show
              </button>
            </div>
            <div class="login-helper-text">Demo only &mdash; do not enter your real Humber password. Passwords are not stored.</div>
          </div>

          <div id="login-error-msg" class="login-error-text" style="display: none;" role="alert"></div>

          <div style="margin-top: 14px;">
            <button type="submit" class="btn-signin-submit">Sign In</button>
          </div>
        </form>
      </section>

      <!-- Student Prototype Notice -->
      <div class="prototype-notice">
        ${ICONS.infoSmall}
        <span><strong>Student Prototype:</strong> This is a simulated demonstration login only. Do not enter real Humber passwords. Passwords are not stored and this app is not connected to Humber College authentication systems.</span>
      </div>
    </div>
  `;
}

function attachLoginEvents() {
  const loginForm = document.getElementById("demo-login-form");
  const idInput = document.getElementById("login-student-id");
  const passwordInput = document.getElementById("login-password");
  const togglePasswordBtn = document.getElementById("toggle-password-btn");
  const errorBox = document.getElementById("login-error-msg");

  if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener("click", () => {
      const isHidden = passwordInput.type === "password";
      passwordInput.type = isHidden ? "text" : "password";
      togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
      togglePasswordBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
      togglePasswordBtn.setAttribute("aria-pressed", isHidden ? "true" : "false");
    });
  }

  if (!loginForm) return;

  loginForm.addEventListener("submit", evt => {
    evt.preventDefault();

    const enteredId = idInput ? idInput.value.trim().toUpperCase() : "";
    const hasPassword = passwordInput ? passwordInput.value.trim().length > 0 : false;

    if (!enteredId) {
      if (errorBox) {
        errorBox.textContent = "Please enter your Humber N number.";
        errorBox.style.display = "block";
      }
      if (idInput) idInput.focus();
      return;
    }

    if (!/^N\d{4,}$/.test(enteredId)) {
      if (errorBox) {
        errorBox.textContent = "Please enter a valid Humber N number (starting with N followed by numbers).";
        errorBox.style.display = "block";
      }
      if (idInput) idInput.focus();
      return;
    }

    if (!hasPassword) {
      if (errorBox) {
        errorBox.textContent = "Please enter a demo password.";
        errorBox.style.display = "block";
      }
      if (passwordInput) passwordInput.focus();
      return;
    }

    // Clear password immediately and never store it
    if (passwordInput) {
      passwordInput.value = "";
    }

    if (errorBox) {
      errorBox.style.display = "none";
      errorBox.textContent = "";
    }

    loadAccountForStudentId(enteredId);
    saveDemoSession();
    showToast(`Signed in as ${studentProfile.name}`);
    navigateToProfile();
  });
}

// ==========================================================================
// CAMPUS COMPASS NAVIGATION MODAL (Preserved Directions Guide)
// ==========================================================================

function openCampusCompassModal(locationKey) {
  const modal = document.getElementById("compass-modal");
  const body = document.getElementById("compass-modal-body");
  if (!modal || !body) return;

  const nav = locationNavData[locationKey];

  if (nav) {
    const navSubline =
      nav.floor && nav.room
        ? `${nav.building} &bull; ${nav.floor} &bull; Room ${nav.room}`
        : nav.building;

    body.innerHTML = `
      <div class="compass-target-box">
        <div class="compass-target-title">${nav.name}</div>
        <div class="compass-target-sub">${navSubline}</div>
        <div style="margin-top: 6px; font-size: 0.78rem; color: var(--color-navy);">${nav.directionsTip}</div>
      </div>

      <div class="compass-search-instruction-box">
        <div class="compass-search-label">Search in Campus Compass:</div>
        <div class="compass-search-badge">${nav.searchTerm}</div>
      </div>

      <div class="compass-steps-list">
        <div class="compass-step-item">
          <span class="compass-step-num">1</span>
          <span>Open or download the official <strong>Humber Campus Compass</strong> app below.</span>
        </div>
        <div class="compass-step-item">
          <span class="compass-step-num">2</span>
          <span>Search for <strong>"${nav.searchTerm}"</strong> inside Campus Compass.</span>
        </div>
        <div class="compass-step-item">
          <span class="compass-step-num">3</span>
          <span>Follow the indoor walking directions to the printer station.</span>
        </div>
      </div>

      ${renderCompassStoreLinksHtml()}

      <div class="compass-disclaimer-note">
        <strong>Navigation Notice:</strong> PrintConnect does not include direct indoor navigation integration. Use Humber's official Campus Compass app for step-by-step walking directions.
      </div>
    `;
  } else {
    body.innerHTML = `
      <div class="compass-target-box">
        <div class="compass-target-title">Humber Campus Compass</div>
        <div class="compass-target-sub">North Campus Printer Locations</div>
      </div>

      <p style="font-size: 0.82rem; color: var(--color-gray-700); margin-bottom: 12px; line-height: 1.4;">
        Select a printer location below to see what to search inside Humber's official <strong>Campus Compass</strong> app for walking directions:
      </p>

      <div style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px;">
        ${locations
          .map(key => {
            const item = locationNavData[key];
            const itemDetail =
              item.floor && item.room
                ? `${item.floor}, Room ${item.room}`
                : item.building;
            return `
              <div style="background-color: var(--color-gray-50); border: 1px solid var(--color-gray-200); border-radius: var(--radius-sm); padding: 9px 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                <div>
                  <strong style="font-size: 0.84rem; color: var(--color-navy);">${item.displayLabel}</strong>
                  <div style="font-size: 0.72rem; color: var(--color-gray-500);">${itemDetail}</div>
                </div>
                <button type="button" class="btn-get-directions" data-modal-compass-loc="${key}">
                  Directions &rarr;
                </button>
              </div>
            `;
          })
          .join("")}
      </div>

      ${renderCompassStoreLinksHtml()}

      <div class="compass-disclaimer-note">
        <strong>Navigation Notice:</strong> PrintConnect does not include an embedded map or direct navigation integration. Walking directions are provided via Humber's official Campus Compass app.
      </div>
    `;

    body.querySelectorAll("[data-modal-compass-loc]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-modal-compass-loc");
        openCampusCompassModal(key);
      });
    });
  }

  modal.style.display = "flex";
}

function renderCompassStoreLinksHtml() {
  return `
    <div class="compass-store-section">
      <div class="compass-store-title">Official Humber Campus Compass App:</div>
      <div class="compass-store-grid">
        <a href="${compassLinks.googlePlay}" target="_blank" rel="noopener noreferrer" class="store-btn">
          Google Play
        </a>
        <a href="${compassLinks.appStore}" target="_blank" rel="noopener noreferrer" class="store-btn">
          App Store
        </a>
      </div>
    </div>
  `;
}

function closeCampusCompassModal() {
  const modal = document.getElementById("compass-modal");
  if (modal) modal.style.display = "none";
  updateBottomNav();
}

// ==========================================================================
// PROBLEM REPORTING MODAL (Preserved Individual Printer Reporting)
// ==========================================================================

function populatePrinterSelect(defaultPrinterId) {
  const select = document.getElementById("report-printer-select");
  if (!select) return;

  select.innerHTML = locations
    .map(locKey => {
      const locMeta = locationNavData[locKey];
      const locPrinters = printers.filter(p => p.locationKey === locKey);
      return `
        <optgroup label="${locMeta ? locMeta.displayLabel : locKey} (${locPrinters.length} Printers)">
          ${locPrinters
            .map(
              p => `
            <option value="${p.id}" ${p.id === defaultPrinterId ? "selected" : ""}>
              ${p.name} - ${p.room} [${getStatusPlainText(p.status, p.queueCount)}]
            </option>
          `
            )
            .join("")}
        </optgroup>
      `;
    })
    .join("");
}

function openReportModal(printerId) {
  const modal = document.getElementById("report-modal");
  if (!modal) return;

  populatePrinterSelect(printerId || selectedPrinterId || printers[0].id);

  const notes = document.getElementById("report-notes");
  if (notes) notes.value = "";

  const problemType = document.getElementById("report-problem-type");
  if (problemType) problemType.selectedIndex = 0;

  const statusUpdate = document.getElementById("report-status-update");
  if (statusUpdate) statusUpdate.value = "Out of Order";

  modal.style.display = "flex";
}

function closeReportModal() {
  const modal = document.getElementById("report-modal");
  if (modal) modal.style.display = "none";
}

function handleReportSubmit(e) {
  e.preventDefault();

  const printerSelect = document.getElementById("report-printer-select");
  const problemTypeSelect = document.getElementById("report-problem-type");
  const notesInput = document.getElementById("report-notes");
  const statusUpdateSelect = document.getElementById("report-status-update");

  const targetPrinterId = printerSelect ? printerSelect.value : null;
  const issueType = problemTypeSelect ? problemTypeSelect.value : "General Problem";
  const extraNotes = notesInput ? notesInput.value.trim() : "";
  const newStatus = statusUpdateSelect ? statusUpdateSelect.value : "Out of Order";

  if (!targetPrinterId) return;

  const targetPrinter = printers.find(p => p.id === targetPrinterId);
  if (targetPrinter) {
    targetPrinter.status = newStatus;
    targetPrinter.lastReportedIssue = `${issueType} (Reported by student)`;
    targetPrinter.notes = `Reported: ${issueType}. ${
      extraNotes ? "Details: " + extraNotes : "Campus technicians notified."
    }`;

    if (newStatus === "Out of Order") {
      targetPrinter.queueCount = 0;
      targetPrinter.paperStatus = "Service Required";
    } else if (newStatus === "Available") {
      targetPrinter.queueCount = 0;
    } else if (newStatus === "In Use" && targetPrinter.queueCount === 0) {
      targetPrinter.queueCount = 1;
    }

    recentReports.unshift({
      printerName: targetPrinter.name,
      issueType: issueType,
      newStatus: newStatus
    });
    saveCurrentAccountData();
  }

  closeReportModal();
  showToast(
    `Report submitted for ${targetPrinter ? targetPrinter.name : "Printer"}. Status updated!`
  );

  // Re-render current screen so status badges and dashboard totals update immediately
  renderApp();
}

// ==========================================================================
// PRINT DOCUMENT MODAL (Simulated Prototype Flow - Mobile & Desktop Friendly)
// ==========================================================================

let selectedPrintFileName = "";
let activePrintPrinterId = null;

function openPrintModal(printerId) {
  const modal = document.getElementById("print-modal");
  const titleEl = document.getElementById("print-modal-title");
  const printer = printers.find(p => p.id === printerId);

  if (!modal || !isPrinterPrintable(printer)) return;

  activePrintPrinterId = printer.id;
  selectedPrintFileName = "";

  if (titleEl) {
    titleEl.textContent = "Print Document";
  }

  renderPrintSelectStep(printer);
  modal.style.display = "flex";
}

function closePrintModal() {
  const modal = document.getElementById("print-modal");
  const fileInput = document.getElementById("print-file-input");

  // Clear file selection immediately so documents are never kept in memory or storage
  if (fileInput) {
    fileInput.value = "";
  }
  selectedPrintFileName = "";
  activePrintPrinterId = null;

  if (modal) {
    modal.style.display = "none";
  }
}

function renderPrintSelectStep(printer) {
  const body = document.getElementById("print-modal-body");
  if (!body) return;

  body.innerHTML = `
    <div class="compass-target-box">
      <div class="compass-target-title">${escapeHtml(printer.name)}</div>
      <div class="compass-target-sub">${escapeHtml(printer.locationName)} &bull; ${escapeHtml(printer.room)}</div>
    </div>

    <label for="print-file-input" class="file-picker-box" id="print-file-picker-label">
      <span aria-hidden="true">${ICONS.fileText}</span>
      <span class="file-picker-title" id="print-picker-title">Choose Word Document</span>
      <span class="file-picker-hint">Tap to browse device files (.doc or .docx)</span>
      <input
        type="file"
        id="print-file-input"
        class="sr-only-file-input"
        accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      />
    </label>

    <div id="print-file-error" class="login-error-text" style="display: none; margin-bottom: 12px;" role="alert"></div>

    <div id="print-selected-file" class="selected-file-card" style="display: none;">
      <span class="selected-file-icon" aria-hidden="true">${ICONS.fileText}</span>
      <div class="selected-file-info">
        <div class="selected-file-label">Selected Document</div>
        <div id="print-selected-filename" class="selected-file-name"></div>
      </div>
    </div>

    <div class="compass-disclaimer-note">
      <strong>Prototype Notice:</strong> Simulated printing only. Your document is not uploaded, stored, or sent to a physical Humber College printer.
    </div>

    <div class="modal-actions">
      <button id="print-cancel-btn" type="button" class="btn-secondary">Cancel</button>
      <button id="print-submit-btn" type="button" class="btn-primary" disabled>Print</button>
    </div>
  `;

  const fileInput = document.getElementById("print-file-input");
  const pickerTitle = document.getElementById("print-picker-title");
  const errorBox = document.getElementById("print-file-error");
  const selectedBox = document.getElementById("print-selected-file");
  const selectedNameEl = document.getElementById("print-selected-filename");
  const cancelBtn = document.getElementById("print-cancel-btn");
  const submitBtn = document.getElementById("print-submit-btn");

  if (fileInput) {
    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];

      if (!file) {
        return;
      }

      const isWordDoc = /\.(doc|docx)$/i.test(file.name);
      if (!isWordDoc) {
        selectedPrintFileName = "";
        fileInput.value = "";
        if (selectedBox) selectedBox.style.display = "none";
        if (submitBtn) submitBtn.disabled = true;
        if (pickerTitle) pickerTitle.textContent = "Choose Word Document";
        if (errorBox) {
          errorBox.textContent = "Please choose a Word document (.doc or .docx).";
          errorBox.style.display = "block";
        }
        return;
      }

      selectedPrintFileName = file.name;
      if (errorBox) {
        errorBox.style.display = "none";
        errorBox.textContent = "";
      }
      if (selectedNameEl) {
        selectedNameEl.textContent = selectedPrintFileName;
      }
      if (selectedBox) {
        selectedBox.style.display = "flex";
      }
      if (pickerTitle) {
        pickerTitle.textContent = "Choose a Different Word Document";
      }
      if (submitBtn) {
        submitBtn.disabled = false;
      }
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", closePrintModal);
  }

  if (submitBtn) {
    submitBtn.addEventListener("click", () => {
      if (!selectedPrintFileName) return;

      const confirmedFileName = selectedPrintFileName;
      const targetPrinter = printers.find(p => p.id === activePrintPrinterId) || printer;

      // Clear file input immediately; never store uploaded documents
      if (fileInput) {
        fileInput.value = "";
      }
      selectedPrintFileName = "";

      renderPrintConfirmationStep(targetPrinter, confirmedFileName);
    });
  }
}

function renderPrintConfirmationStep(printer, fileName) {
  const titleEl = document.getElementById("print-modal-title");
  const body = document.getElementById("print-modal-body");
  if (!body) return;

  if (titleEl) {
    titleEl.textContent = "Print Request Submitted";
  }

  body.innerHTML = `
    <div class="print-confirm-view">
      <div class="print-confirm-icon" aria-hidden="true">
        ${ICONS.checkCircle}
      </div>
      <h4 class="print-confirm-title">Print Request Submitted</h4>
      <p class="print-confirm-sub">
        Your print request has been submitted in the PrintConnect prototype.
      </p>

      <div class="print-confirm-summary">
        <div class="info-row">
          <span class="info-label">Document</span>
          <span class="info-value">${escapeHtml(fileName)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Printer</span>
          <span class="info-value">${escapeHtml(printer.name)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Station</span>
          <span class="info-value">${escapeHtml(printer.room)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Submission Type</span>
          <span class="info-value">Simulated Prototype</span>
        </div>
      </div>

      <div class="compass-disclaimer-note" style="width: 100%; text-align: left;">
        <strong>Prototype Notice:</strong> This is a simulated prototype confirmation. Your document was not physically printed, stored, or sent to Humber College's printing system.
      </div>
    </div>

    <div class="modal-actions">
      <button id="print-done-btn" type="button" class="btn-primary" style="width: 100%;">
        Return to Printer Details
      </button>
    </div>
  `;

  const doneBtn = document.getElementById("print-done-btn");
  if (doneBtn) {
    doneBtn.addEventListener("click", closePrintModal);
  }
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ==========================================================================
// INITIALIZATION
// ==========================================================================

/**
 * Keeps the iPhone 15 Plus preview frame (430x932 CSS viewport + 10px narrow bezel)
 * at true portrait proportions on shorter desktop/laptop monitors without squashing
 * into a tablet ratio. On real mobile viewports (< 480px), no scaling is applied.
 */
function updateIPhoneFrameScale() {
  const stage = document.getElementById("iphone-stage");
  const device = document.getElementById("iphone-device");
  if (!stage || !device) return;

  if (window.innerWidth < 480) {
    stage.style.width = "";
    stage.style.height = "";
    device.style.transform = "";
    return;
  }

  const frameWidth = 450; // 430px viewport + 20px narrow bezel
  const frameHeight = 952; // 932px viewport + 20px narrow bezel
  const availWidth = Math.max(280, window.innerWidth - 32);
  const availHeight = Math.max(480, window.innerHeight - 32);
  const scale = Math.min(1, availWidth / frameWidth, availHeight / frameHeight);

  stage.style.width = `${Math.round(frameWidth * scale)}px`;
  stage.style.height = `${Math.round(frameHeight * scale)}px`;
  device.style.transform = scale < 1 ? `scale(${scale})` : "";
}

document.addEventListener("DOMContentLoaded", () => {
  // Maintain exact iPhone 15 Plus portrait proportions on desktop preview
  updateIPhoneFrameScale();
  window.addEventListener("resize", updateIPhoneFrameScale);

  // Load active demo session and that student's isolated account data before first render
  initDemoSession();

  // Render initial screen (Home by default, or Login if signed out in this session)
  renderApp();

  // Keep active student's isolated account data synced if changed in another open tab
  window.addEventListener("storage", evt => {
    if (isSignedIn && activeStudentId && evt.key === getAccountStorageKey(activeStudentId)) {
      loadAccountForStudentId(activeStudentId);
      renderApp();
    }
  });

  // Top-right Header Campus Compass external link (Android / iPhone detection)
  const headerCompassLink = document.getElementById("header-compass-btn");
  if (headerCompassLink) {
    headerCompassLink.href = getCampusCompassUrl();
    headerCompassLink.addEventListener("click", () => {
      headerCompassLink.href = getCampusCompassUrl();
    });
  }

  // Bottom Navigation Tabs (Home, Printers, Map, Profile)
  const navHomeBtn = document.getElementById("nav-home-btn");
  if (navHomeBtn) {
    navHomeBtn.addEventListener("click", navigateToHome);
  }

  const navPrintersBtn = document.getElementById("nav-printers-btn");
  if (navPrintersBtn) {
    navPrintersBtn.addEventListener("click", () => {
      currentStatusFilter = "All";
      searchQuery = "";
      navigateToFind("All");
    });
  }

  const navMapBtn = document.getElementById("nav-map-btn");
  if (navMapBtn) {
    navMapBtn.addEventListener("click", () => {
      openCampusCompassModal();
    });
  }

  const navProfileBtn = document.getElementById("nav-profile-btn");
  if (navProfileBtn) {
    navProfileBtn.addEventListener("click", navigateToProfile);
  }

  // Campus Compass modal close controls
  const compassCloseBtn = document.getElementById("compass-close-btn");
  if (compassCloseBtn) {
    compassCloseBtn.addEventListener("click", closeCampusCompassModal);
  }

  const compassModal = document.getElementById("compass-modal");
  if (compassModal) {
    compassModal.addEventListener("click", evt => {
      if (evt.target === compassModal) closeCampusCompassModal();
    });
  }

  // Report Issue modal close & submit controls
  const modalCloseBtn = document.getElementById("modal-close-btn");
  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeReportModal);

  const modalCancelBtn = document.getElementById("modal-cancel-btn");
  if (modalCancelBtn) modalCancelBtn.addEventListener("click", closeReportModal);

  const modalOverlay = document.getElementById("report-modal");
  if (modalOverlay) {
    modalOverlay.addEventListener("click", evt => {
      if (evt.target === modalOverlay) closeReportModal();
    });
  }

  const reportForm = document.getElementById("report-form");
  if (reportForm) {
    reportForm.addEventListener("submit", handleReportSubmit);
  }

  // Print Document modal close controls
  const printCloseBtn = document.getElementById("print-close-btn");
  if (printCloseBtn) printCloseBtn.addEventListener("click", closePrintModal);

  const printModal = document.getElementById("print-modal");
  if (printModal) {
    printModal.addEventListener("click", evt => {
      if (evt.target === printModal) closePrintModal();
    });
  }

  // Sign Out confirmation modal controls
  const signOutCloseBtn = document.getElementById("signout-close-btn");
  if (signOutCloseBtn) signOutCloseBtn.addEventListener("click", closeSignOutModal);

  const signOutCancelBtn = document.getElementById("signout-cancel-btn");
  if (signOutCancelBtn) signOutCancelBtn.addEventListener("click", closeSignOutModal);

  const signOutConfirmBtn = document.getElementById("signout-confirm-btn");
  if (signOutConfirmBtn) signOutConfirmBtn.addEventListener("click", confirmSignOut);

  const signOutModal = document.getElementById("signout-modal");
  if (signOutModal) {
    signOutModal.addEventListener("click", evt => {
      if (evt.target === signOutModal) closeSignOutModal();
    });
  }
});
