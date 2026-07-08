import type { WorkspaceData } from '../data/types'
import { buildSeedData } from '../data/seed'

const STORAGE_KEY = 'ledgerflow:workspace:v1'

// Loads persisted workspace data, falling back to the seeded dataset when
// nothing is stored or the stored payload is unreadable.
export function loadWorkspace(): WorkspaceData {
  if (typeof localStorage === 'undefined') {
    return buildSeedData()
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return buildSeedData()
    }
    const parsed = JSON.parse(raw) as Partial<WorkspaceData>
    if (!parsed.clients || !parsed.invoices || !parsed.expenses || !parsed.settings) {
      return buildSeedData()
    }
    return parsed as WorkspaceData
  } catch {
    return buildSeedData()
  }
}

export function saveWorkspace(data: WorkspaceData): void {
  if (typeof localStorage === 'undefined') {
    return
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Storage may be full or unavailable (private mode); ignore persistence
    // failures so the in-memory session keeps working.
  }
}

export function clearWorkspace(): void {
  if (typeof localStorage === 'undefined') {
    return
  }
  localStorage.removeItem(STORAGE_KEY)
}
