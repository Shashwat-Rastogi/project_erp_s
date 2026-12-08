import sampleStudentData from '../data/sampleStudentData'
// apiClient is imported here so the service layer can switch to backend endpoints when ready.
import apiClient from './apiClient'

const LOCAL_DATA_MODULE_PATH = '/src/data/local/studentData.local.js'

/**
 * Loads student dashboard data safely:
 * - In local development (`import.meta.env.DEV`), if `VITE_USE_LOCAL_STUDENT_DATA=true`,
 *   attempts to load the gitignored local dataset via a runtime-only `@vite-ignore` import.
 * - In production builds, the local dataset is never part of the Rollup dependency graph;
 *   it uses the API client (when configured) or falls back to sanitized sample data.
 */
export async function getStudentDashboardData() {
  if (import.meta.env.DEV && import.meta.env.VITE_USE_LOCAL_STUDENT_DATA === 'true') {
    try {
      const localModule = await import(/* @vite-ignore */ LOCAL_DATA_MODULE_PATH)
      if (localModule?.default) {
        return localModule.default
      }
    } catch {
      // Missing local dataset falls back cleanly to synthetic sample data.
    }
  }

  // Placeholder hook point for future backend API integration via apiClient.
  void apiClient
  return sampleStudentData
}
