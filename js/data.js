/**
 * Humber PrintConnect - Prototype Data
 * Local JSON Data for SEVENTEEN physical campus printers across FOUR locations:
 * - LRC2 (Library): 4 printers
 * - LRC3 (Library): 4 printers
 * - LRC4: 4 printers
 * - Game Zone: 5 printers
 * 
 * NOTE: All statuses and queue figures are simulated filler content
 * for this mid-fidelity student prototype. There is no live connection
 * to Humber College production systems.
 */

const PRINTERS_DATA = [
  // --- Location 1: LRC2 (Library) (4 Printers) ---
  {
    id: "lrc2-01",
    shortName: "Printer 1",
    name: "LRC2 - Printer 1",
    locationKey: "LRC2",
    locationLabel: "LRC2 (Library)",
    locationName: "Learning Resource Commons (LRC)",
    building: "Learning Resource Commons (LRC)",
    floor: "",
    room: "Library Station 1",
    status: "In Use",
    printerType: "High-Speed B&W Laser",
    paperLevel: 65,
    paperStatus: "Moderate (65%)",
    queueCount: 0,
    features: ["High-Speed B&W", "Duplex (2-sided)", "Student Card Tap"],
    lastReportedIssue: "None",
    notes: "Currently in use with 0 jobs waiting in the queue.",
    isFavorite: false
  },
  {
    id: "lrc2-02",
    shortName: "Printer 2",
    name: "LRC2 - Printer 2",
    locationKey: "LRC2",
    locationLabel: "LRC2 (Library)",
    locationName: "Learning Resource Commons (LRC)",
    building: "Learning Resource Commons (LRC)",
    floor: "",
    room: "Library Station 2",
    status: "Available",
    printerType: "Multi-Function Colour & B&W Laser",
    paperLevel: 85,
    paperStatus: "Good (85%)",
    queueCount: 0,
    features: ["Colour", "B&W", "Duplex (2-sided)", "Student Card Tap", "Scanner"],
    lastReportedIssue: "None",
    notes: "Operational and ready for student print jobs.",
    isFavorite: false
  },
  {
    id: "lrc2-03",
    shortName: "Printer 3",
    name: "LRC2 - Printer 3",
    locationKey: "LRC2",
    locationLabel: "LRC2 (Library)",
    locationName: "Learning Resource Commons (LRC)",
    building: "Learning Resource Commons (LRC)",
    floor: "",
    room: "Library Station 3",
    status: "Out of Order",
    printerType: "High-Speed B&W Laser",
    paperLevel: 0,
    paperStatus: "Empty (0%)",
    queueCount: 0,
    features: ["High-Speed B&W", "Duplex (2-sided)", "Student Card Tap"],
    lastReportedIssue: "Printer offline / Service required",
    notes: "Temporarily out of order. Maintenance requested.",
    isFavorite: false
  },
  {
    id: "lrc2-04",
    shortName: "Printer 4",
    name: "LRC2 - Printer 4",
    locationKey: "LRC2",
    locationLabel: "LRC2 (Library)",
    locationName: "Learning Resource Commons (LRC)",
    building: "Learning Resource Commons (LRC)",
    floor: "",
    room: "Library Station 4",
    status: "Available",
    printerType: "High-Speed B&W Laser",
    paperLevel: 80,
    paperStatus: "Good (80%)",
    queueCount: 0,
    features: ["High-Speed B&W", "Duplex (2-sided)", "Student Card Tap"],
    lastReportedIssue: "None",
    notes: "Operational and ready for student print jobs.",
    isFavorite: false
  },

  // --- Location 2: LRC3 (Library) (4 Printers) ---
  {
    id: "lrc3-01",
    shortName: "Printer 1",
    name: "LRC3 - Printer 1",
    locationKey: "LRC3",
    locationLabel: "LRC3 (Library)",
    locationName: "LRC 3rd Floor (Library Commons)",
    building: "Learning Resource Commons (LRC)",
    floor: "3rd Floor",
    room: "LRC 302 - Station A",
    status: "Available",
    printerType: "Multi-Function Colour & B&W Laser",
    paperLevel: 90,
    paperStatus: "Good (90%)",
    queueCount: 0,
    features: ["Colour", "B&W", "Duplex (2-sided)", "Student Card Tap", "Scanner"],
    lastReportedIssue: "None",
    notes: "Printer is operational, paper trays are full, ready for jobs.",
    isFavorite: false
  },
  {
    id: "lrc3-02",
    shortName: "Printer 2",
    name: "LRC3 - Printer 2",
    locationKey: "LRC3",
    locationLabel: "LRC3 (Library)",
    locationName: "LRC 3rd Floor (Library Commons)",
    building: "Learning Resource Commons (LRC)",
    floor: "3rd Floor",
    room: "LRC 302 - Station B",
    status: "In Use",
    printerType: "High-Speed B&W Laser",
    paperLevel: 60,
    paperStatus: "Moderate (60%)",
    queueCount: 5,
    features: ["High-Speed B&W", "Duplex (2-sided)", "Student Card Tap"],
    lastReportedIssue: "Active student queue",
    notes: "Currently in use with 5 jobs waiting in the queue.",
    isFavorite: false
  },
  {
    id: "lrc3-03",
    shortName: "Printer 3",
    name: "LRC3 - Printer 3",
    locationKey: "LRC3",
    locationLabel: "LRC3 (Library)",
    locationName: "LRC 3rd Floor (Library Commons)",
    building: "Learning Resource Commons (LRC)",
    floor: "3rd Floor",
    room: "LRC 302 - Station C",
    status: "Available",
    printerType: "Multi-Function Colour & B&W Laser",
    paperLevel: 80,
    paperStatus: "Good (80%)",
    queueCount: 0,
    features: ["Colour", "B&W", "Duplex (2-sided)", "Student Card Tap"],
    lastReportedIssue: "None",
    notes: "Operational and ready for printing.",
    isFavorite: false
  },
  {
    id: "lrc3-04",
    shortName: "Printer 4",
    name: "LRC3 - Printer 4",
    locationKey: "LRC3",
    locationLabel: "LRC3 (Library)",
    locationName: "LRC 3rd Floor (Library Commons)",
    building: "Learning Resource Commons (LRC)",
    floor: "3rd Floor",
    room: "LRC 302 - Station D",
    status: "Out of Order",
    printerType: "High-Speed B&W Laser",
    paperLevel: 0,
    paperStatus: "Empty (0%)",
    queueCount: 0,
    features: ["High-Speed B&W", "Duplex (2-sided)", "Student Card Tap"],
    lastReportedIssue: "Paper jam / Maintenance requested",
    notes: "Temporarily out of order. Campus technician notified.",
    isFavorite: false
  },

  // --- Location 3: LRC4 (4 Printers) ---
  {
    id: "lrc4-01",
    shortName: "Printer 1",
    name: "LRC4 - Printer 1",
    locationKey: "LRC4",
    locationLabel: "LRC4",
    locationName: "LRC 4th Floor (Quiet Study Zone)",
    building: "Learning Resource Commons (LRC)",
    floor: "4th Floor",
    room: "LRC 418 - Station A",
    status: "Available",
    printerType: "High-Speed B&W Laser",
    paperLevel: 75,
    paperStatus: "Good (75%)",
    queueCount: 0,
    features: ["High-Speed B&W", "Duplex (2-sided)", "Stapling", "Card Tap"],
    lastReportedIssue: "None",
    notes: "Ready for printing in the 4th floor quiet study zone.",
    isFavorite: false
  },
  {
    id: "lrc4-02",
    shortName: "Printer 2",
    name: "LRC4 - Printer 2",
    locationKey: "LRC4",
    locationLabel: "LRC4",
    locationName: "LRC 4th Floor (Quiet Study Zone)",
    building: "Learning Resource Commons (LRC)",
    floor: "4th Floor",
    room: "LRC 418 - Station B",
    status: "In Use",
    printerType: "High-Speed B&W Laser",
    paperLevel: 35,
    paperStatus: "Low (35%)",
    queueCount: 3,
    features: ["High-Speed B&W", "Duplex (2-sided)", "Card Tap"],
    lastReportedIssue: "High queue demand",
    notes: "Currently in use with 3 jobs waiting in the queue.",
    isFavorite: false
  },
  {
    id: "lrc4-03",
    shortName: "Printer 3",
    name: "LRC4 - Printer 3",
    locationKey: "LRC4",
    locationLabel: "LRC4",
    locationName: "LRC 4th Floor (Quiet Study Zone)",
    building: "Learning Resource Commons (LRC)",
    floor: "4th Floor",
    room: "LRC 418 - Station C",
    status: "Out of Order",
    printerType: "Multi-Function Colour & B&W Laser",
    paperLevel: 0,
    paperStatus: "Empty (0%)",
    queueCount: 0,
    features: ["Colour", "B&W", "Duplex", "Card Tap"],
    lastReportedIssue: "Tray 1 feed jam / Paper empty",
    notes: "Offline. Paper jam reported; maintenance requested.",
    isFavorite: false
  },
  {
    id: "lrc4-04",
    shortName: "Printer 4",
    name: "LRC4 - Printer 4",
    locationKey: "LRC4",
    locationLabel: "LRC4",
    locationName: "LRC 4th Floor (Quiet Study Zone)",
    building: "Learning Resource Commons (LRC)",
    floor: "4th Floor",
    room: "LRC 418 - Station D",
    status: "Available",
    printerType: "High-Speed B&W Laser",
    paperLevel: 85,
    paperStatus: "Good (85%)",
    queueCount: 0,
    features: ["High-Speed B&W", "Duplex (2-sided)", "Card Tap"],
    lastReportedIssue: "None",
    notes: "Ready for printing in the 4th floor quiet study zone.",
    isFavorite: false
  },

  // --- Location 4: Game Zone (5 Printers) ---
  {
    id: "gz-01",
    shortName: "Printer 1",
    name: "Game Zone - Printer 1",
    locationKey: "Game Zone",
    locationLabel: "Game Zone",
    locationName: "Student Centre (Building K) - Game Zone",
    building: "Student Centre (Building K)",
    floor: "1st Floor",
    room: "K102 Concourse - Station 1",
    status: "Available",
    printerType: "Colour Laser Printer",
    paperLevel: 85,
    paperStatus: "Good (85%)",
    queueCount: 0,
    features: ["Colour", "Photo Finish", "Duplex", "Card Tap"],
    lastReportedIssue: "None",
    notes: "Operational and ready for student jobs.",
    isFavorite: false
  },
  {
    id: "gz-02",
    shortName: "Printer 2",
    name: "Game Zone - Printer 2",
    locationKey: "Game Zone",
    locationLabel: "Game Zone",
    locationName: "Student Centre (Building K) - Game Zone",
    building: "Student Centre (Building K)",
    floor: "1st Floor",
    room: "K102 Concourse - Station 2",
    status: "In Use",
    printerType: "High-Speed B&W Laser",
    paperLevel: 50,
    paperStatus: "Moderate (50%)",
    queueCount: 2,
    features: ["B&W", "Duplex", "Card Tap"],
    lastReportedIssue: "Active student queue",
    notes: "Currently in use with 2 jobs waiting in the queue.",
    isFavorite: false
  },
  {
    id: "gz-03",
    shortName: "Printer 3",
    name: "Game Zone - Printer 3",
    locationKey: "Game Zone",
    locationLabel: "Game Zone",
    locationName: "Student Centre (Building K) - Game Zone",
    building: "Student Centre (Building K)",
    floor: "1st Floor",
    room: "K102 Concourse - Station 3",
    status: "Out of Order",
    printerType: "Colour Laser Printer",
    paperLevel: 10,
    paperStatus: "Low (10%)",
    queueCount: 0,
    features: ["Colour", "Card Tap"],
    lastReportedIssue: "Touchscreen error / Offline",
    notes: "Touchscreen unresponsive. Technician dispatch requested.",
    isFavorite: false
  },
  {
    id: "gz-04",
    shortName: "Printer 4",
    name: "Game Zone - Printer 4",
    locationKey: "Game Zone",
    locationLabel: "Game Zone",
    locationName: "Student Centre (Building K) - Game Zone",
    building: "Student Centre (Building K)",
    floor: "1st Floor",
    room: "K102 Concourse - Station 4",
    status: "Available",
    printerType: "Multi-Function Colour & B&W Laser",
    paperLevel: 70,
    paperStatus: "Good (70%)",
    queueCount: 0,
    features: ["Colour", "B&W", "Duplex (2-sided)", "Card Tap"],
    lastReportedIssue: "None",
    notes: "Operational and ready for student print jobs.",
    isFavorite: false
  },
  {
    id: "gz-05",
    shortName: "Printer 5",
    name: "Game Zone - Printer 5",
    locationKey: "Game Zone",
    locationLabel: "Game Zone",
    locationName: "Student Centre (Building K) - Game Zone",
    building: "Student Centre (Building K)",
    floor: "1st Floor",
    room: "K102 Concourse - Station 5",
    status: "In Use",
    printerType: "High-Speed B&W Laser",
    paperLevel: 45,
    paperStatus: "Moderate (45%)",
    queueCount: 4,
    features: ["High-Speed B&W", "Duplex (2-sided)", "Card Tap"],
    lastReportedIssue: "Active student queue",
    notes: "Currently in use with 4 jobs waiting in the queue.",
    isFavorite: false
  }
];

// Available Locations list matching the wireframe sketches
const LOCATIONS = ["LRC2", "LRC3", "LRC4", "Game Zone"];

// Location display metadata & Campus Compass navigation details
const LOCATION_NAV_DATA = {
  "LRC2": {
    key: "LRC2",
    displayLabel: "LRC2 (Library)",
    name: "LRC2 (Library)",
    building: "Learning Resource Commons (LRC)",
    floor: "",
    room: "",
    searchTerm: "LRC2 Library",
    iconType: "library",
    directionsTip: "Located in the Learning Resource Commons (LRC). Specific floor and room details will be added once confirmed."
  },
  "LRC3": {
    key: "LRC3",
    displayLabel: "LRC3 (Library)",
    name: "LRC3 - 3rd Floor Library Commons",
    building: "Learning Resource Commons (LRC)",
    floor: "3rd Floor",
    room: "LRC 302",
    searchTerm: "LRC 302",
    iconType: "library",
    directionsTip: "Take the LRC main elevators or central stairs to the 3rd floor. Enter through the Library Commons."
  },
  "LRC4": {
    key: "LRC4",
    displayLabel: "LRC4",
    name: "LRC4 - 4th Floor Quiet Study Zone",
    building: "Learning Resource Commons (LRC)",
    floor: "4th Floor",
    room: "LRC 418",
    searchTerm: "LRC 418",
    iconType: "library",
    directionsTip: "Take the LRC main elevators to the 4th floor quiet study wing. Printers are located near Room LRC 418."
  },
  "Game Zone": {
    key: "Game Zone",
    displayLabel: "Game Zone",
    name: "Game Zone - Student Centre Lounge",
    building: "Student Centre (Building K)",
    floor: "1st Floor",
    room: "K102 Concourse",
    searchTerm: "Game Zone K102",
    iconType: "gamepad",
    directionsTip: "Enter the Student Centre (Building K) main concourse on the 1st floor. Printers are located adjacent to the Game Zone lounge."
  }
};

// Official Humber Campus Compass app download URLs
const CAMPUS_COMPASS_LINKS = {
  googlePlay: "https://play.google.com/store/apps/details?id=ca.humber.campus",
  appStore: "https://apps.apple.com/ca/app/humber-campus-compass/id1475024419"
};

// Simulated student profile filler content (default signed-in account)
const STUDENT_PROFILE = {
  name: "Neil Adrian Cabiles",
  initials: "NC",
  avatar: "assets/profile-avatar.jpg",
  studentId: "N01690037",
  campus: "Humber North Campus",
  program: "Multimedia Design and Development"
};

// Simulated demo student accounts keyed by Humber N Number (no passwords stored)
const DEMO_ACCOUNTS = {
  "N01690037": {
    name: "Neil Adrian Cabiles",
    initials: "NC",
    avatar: "assets/profile-avatar.jpg",
    studentId: "N01690037",
    campus: "Humber North Campus",
    program: "Multimedia Design and Development",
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

// Prototype disclaimer notice
const PROTOTYPE_DISCLAIMER = "Simulated prototype data for academic evaluation. Not connected to live Humber College systems.";

// Attach to window object for access in app.js
window.PRINTERS_DATA = PRINTERS_DATA;
window.LOCATIONS = LOCATIONS;
window.LOCATION_NAV_DATA = LOCATION_NAV_DATA;
window.CAMPUS_COMPASS_LINKS = CAMPUS_COMPASS_LINKS;
window.STUDENT_PROFILE = STUDENT_PROFILE;
window.DEMO_ACCOUNTS = DEMO_ACCOUNTS;
window.PROTOTYPE_DISCLAIMER = PROTOTYPE_DISCLAIMER;
