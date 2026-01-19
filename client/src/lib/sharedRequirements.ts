const SHARED_REQUIREMENTS_KEY = "fcf_shared_requirements";

export interface SharedRequirement {
  title: string;
  completedAt: string;
  completedInTrail: string;
}

export function getSharedRequirements(): Record<string, SharedRequirement> {
  const saved = localStorage.getItem(SHARED_REQUIREMENTS_KEY);
  return saved ? JSON.parse(saved) : {};
}

export function markSharedRequirement(title: string, trailName: string): void {
  const shared = getSharedRequirements();
  if (!shared[title]) {
    shared[title] = {
      title,
      completedAt: new Date().toISOString(),
      completedInTrail: trailName
    };
    localStorage.setItem(SHARED_REQUIREMENTS_KEY, JSON.stringify(shared));
  }
}

export function unmarkSharedRequirement(title: string): void {
  const shared = getSharedRequirements();
  if (shared[title]) {
    delete shared[title];
    localStorage.setItem(SHARED_REQUIREMENTS_KEY, JSON.stringify(shared));
  }
}

export function isSharedRequirementComplete(title: string): boolean {
  const shared = getSharedRequirements();
  return !!shared[title];
}

export function getCompletedSharedRequirementInfo(title: string): SharedRequirement | null {
  const shared = getSharedRequirements();
  return shared[title] || null;
}
