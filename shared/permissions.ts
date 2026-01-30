export const ROLE_LEVELS = {
  PUBLIC: 1,
  MEMBER: 2,
  OUTPOST_COORDINATOR: 2.5,
  CHAPTER_LEADER: 3,        // Also covers District Leader (same level)
  TERRITORY_LEADER: 4,
  MASTER: 5                 // Highest admin level (National Staff merged into Master)
} as const;

export const ROLE_NAMES: Record<number, string> = {
  1: "Public",
  2: "Member",
  2.5: "Outpost Coordinator",
  3: "Chapter/District Leader",
  4: "Territory Leader",
  5: "Master"
};

export const FEATURE_PERMISSIONS = {
  DOCS_PUBLIC: 1,
  ABOUT_FCF: 1,
  
  DOCS_MEMBER: 2,
  DASHBOARD_SELF: 2,
  SERVICE_LOG_SELF: 2,
  TRAIL_PROGRESS: 2,
  VIEW_EVENTS: 2,
  VIEW_TERRITORY_MAP: 2,
  VIEW_LEADERSHIP: 2,
  MENTORSHIP_MENTEE: 2,
  
  OUTPOST_TOOLS: 2.5,
  VIEW_ACCOUNTS: 2.5,
  MANAGE_OUTPOST_MEMBERS: 2.5,
  MENTORSHIP_MENTOR: 2.5,
  
  CHAPTER_DASHBOARD: 3,
  VERIFY_SERVICE: 3,
  APPROVE_ADVANCEMENT: 3,
  MANAGE_CHAPTER_MEMBERS: 3,
  EDIT_CHAPTER_LEADERSHIP: 3,
  CREATE_EVENT: 3,
  
  REGIONAL_REPORTS: 4,
  TERRITORY_MANAGEMENT: 4,
  EDIT_TERRITORY_LEADERSHIP: 4,
  MANAGE_TERRITORY_EVENTS: 4,
  
  // Territory Leader (4) and Master (5) - admin permissions
  NATIONAL_ADMIN_PANEL: 4,
  EDIT_GLOBAL_CONTENT: 4,
  ASSIGN_ROLES_1_5: 4,
  MANAGE_ALL_EVENTS: 4,
  VIEW_ALL_ACCOUNTS: 4,
  MENTORSHIP_ADMIN: 4,
  MASTER_CONTROLS: 4,
  DELETE_ACCOUNTS: 4,
  RESET_PASSWORDS: 4
} as const;

export type FeatureKey = keyof typeof FEATURE_PERMISSIONS;

export function canAccess(userLevel: number | undefined | null, featureKey: FeatureKey): boolean {
  const effectiveLevel = userLevel ?? ROLE_LEVELS.PUBLIC;
  const requiredLevel = FEATURE_PERMISSIONS[featureKey];
  return effectiveLevel >= requiredLevel;
}

export function getUserRoleName(level: number | undefined | null): string {
  if (level === undefined || level === null) return ROLE_NAMES[1];
  return ROLE_NAMES[level] || `Level ${level}`;
}

export function getAccessibleFeatures(userLevel: number | undefined | null): FeatureKey[] {
  const effectiveLevel = userLevel ?? ROLE_LEVELS.PUBLIC;
  return (Object.keys(FEATURE_PERMISSIONS) as FeatureKey[]).filter(
    key => effectiveLevel >= FEATURE_PERMISSIONS[key]
  );
}

// FCF Level hierarchy for mentorship qualification
export const FCF_LEVEL_ORDER = {
  PRE_FCF: 0,
  FRONTIERSMEN: 1,
  BUCKSKIN: 2,
  WILDERNESS: 3
} as const;

export type FcfLevelKey = keyof typeof FCF_LEVEL_ORDER;

/**
 * Determines if a mentor can mentor a mentee based on FCF levels.
 * - Wilderness can mentor anyone (Buckskin, Frontiersmen, Pre-FCF)
 * - Buckskin can mentor Frontiersmen + Pre-FCF only
 * - Frontiersmen can mentor Pre-FCF only
 * - Pre-FCF cannot mentor anyone
 */
export function canMentor(mentorLevel: string, menteeLevel: string): boolean {
  const mentorRank = FCF_LEVEL_ORDER[mentorLevel as FcfLevelKey];
  const menteeRank = FCF_LEVEL_ORDER[menteeLevel as FcfLevelKey];
  
  if (mentorRank === undefined || menteeRank === undefined) {
    return false;
  }
  
  // Mentor must be at a higher level than mentee
  return mentorRank > menteeRank;
}

/**
 * Returns the FCF levels a mentor can mentor based on their level.
 */
export function getMentorableLevels(mentorLevel: string): string[] {
  const mentorRank = FCF_LEVEL_ORDER[mentorLevel as FcfLevelKey];
  if (mentorRank === undefined || mentorRank === 0) return [];
  
  return Object.entries(FCF_LEVEL_ORDER)
    .filter(([_, rank]) => rank < mentorRank)
    .map(([level]) => level);
}
