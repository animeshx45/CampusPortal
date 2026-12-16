/**
 * Frontend Entity Shapes & Enums
 * Mapped 1:1 to Spring Boot Modals in d:\campus_portal\src\main\java\com\springai\campus_portal
 */

// Matches com.springai.campus_portal.Enums.Role
export const ROLES = {
  ADMIN: 'ADMIN',
  TNP: 'TNP',
  CLUB_COORDINATOR: 'CLUB_COORDINATOR',
  STUDENT: 'STUDENT',
};

export const ROLE_LABELS = {
  ADMIN: 'Administrator',
  TNP: 'Training & Placement Cell',
  CLUB_COORDINATOR: 'Club Coordinator',
  STUDENT: 'Student',
};

export const EVENT_CATEGORIES = [
  'Hackathon',
  'Workshop',
  'Seminar',
  'Tech Talk',
  'Cultural',
  'Competition',
];

export const CLUB_CATEGORIES = [
  'Technical',
  'Cultural',
  'Sports',
  'Literary',
  'Entrepreneurship',
];

export const BRANCH_OPTIONS = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AIDS', 'AIML'];

// Matches Modals/Users.java
export const createEmptyUser = () => ({
  name: '',
  email: '', // @Id in Users.java
  password: '',
  branch: '',
  cgpa: '',
  role: ROLES.STUDENT,
  graduation_year: '', // exact snake_case field name in Users.java
});

// Matches Modals/Clubs.java
export const createEmptyClub = () => ({
  id: null,
  name: '',
  description: '',
  category: 'Technical',
  coordinatorId: '',
});

// Matches Modals/Events.java
export const createEmptyEvent = () => ({
  id: null,
  name: '',
  description: '',
  category: 'Workshop',
  venue: '',
  eventDate: '', // LocalDateTime ISO string e.g. "2026-12-20T10:30:00"
  posterUrl: '',
  registrationLink: '',
  club: { id: '' }, // @ManyToOne Clubs club
});

// Matches Modals/TPcell.java
export const createEmptyTPcell = () => ({
  id: null,
  companyName: '',
  jobRole: '',
  packageLpa: '',
  minCgpa: '',
  allowedBranches: '', // comma-separated TEXT in TPcell.java
  deadline: '', // LocalDateTime ISO string
  applyLink: '',
  companyPosterUrl: '',
  postedBy: { email: '' }, // @ManyToOne Users postedBy
});

// Matches Modals/PlacementsStactics.java
export const createEmptyPlacementStat = () => ({
  id: null,
  companyName: '',
  jobRole: '',
  packageLpa: '',
  studentsSelected: '',
});

/**
 * Helper: Convert HTML datetime-local ("YYYY-MM-DDTHH:mm") to Java LocalDateTime ("YYYY-MM-DDTHH:mm:00")
 */
export const toBackendDateTime = (value) => {
  if (!value) return null;
  return value.length === 16 ? `${value}:00` : value;
};

/**
 * Helper: Convert Java LocalDateTime ("YYYY-MM-DDTHH:mm:ss") to HTML datetime-local ("YYYY-MM-DDTHH:mm")
 */
export const toInputDateTime = (value) => {
  if (!value) return '';
  return value.slice(0, 16);
};

/**
 * Helper: Check if a student meets TPcell company eligibility
 */
export const checkStudentEligibility = (company, user) => {
  if (!user || user.role !== ROLES.STUDENT) {
    return { eligible: true, reasons: [] };
  }
  const reasons = [];

  if (company.minCgpa != null && user.cgpa != null && Number(user.cgpa) < Number(company.minCgpa)) {
    reasons.push(`Min CGPA ${company.minCgpa} required (yours: ${user.cgpa})`);
  }

  if (company.allowedBranches && user.branch) {
    const allowed = company.allowedBranches
      .split(',')
      .map((b) => b.trim().toUpperCase())
      .filter(Boolean);
    if (allowed.length > 0 && !allowed.includes('ALL') && !allowed.includes(user.branch.trim().toUpperCase())) {
      reasons.push(`Allowed branches: ${company.allowedBranches}`);
    }
  }

  if (company.deadline && new Date(company.deadline) < new Date()) {
    reasons.push('Application deadline passed');
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
};

