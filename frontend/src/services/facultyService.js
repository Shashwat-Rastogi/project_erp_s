import apiClient from './apiClient'

const MOCK_STORE_PATH = '/src/data/mock/facultyMockStore.js'

async function loadMockStore() {
  if (!import.meta.env.DEV) return null
  return import(/* @vite-ignore */ MOCK_STORE_PATH)
}

/**
 * Faculty service abstraction:
 * - In development (`import.meta.env.DEV`), uses the isolated synthetic mock store
 *   via a runtime `@vite-ignore` import so synthetic data & mock mutations are never
 *   bundled into production `dist/` and never sent to backend APIs.
 * - In production builds, delegates to the backend Faculty API via `apiClient`.
 */
export async function getFacultyDashboardData() {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    if (mockStore?.getMockFacultyDashboard) {
      return mockStore.getMockFacultyDashboard()
    }
  }

  const response = await apiClient.get('/faculty/me')
  return response.data
}

export async function updateFacultyAttendance(payload) {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    if (mockStore?.updateMockAttendanceRecord) {
      return mockStore.updateMockAttendanceRecord(payload)
    }
  }

  const response = await apiClient.patch('/faculty/attendance', {
    studentRollNumber: payload.studentRollNumber,
    subjectCode: payload.subjectCode,
    total: payload.total,
    present: payload.present,
    absent: payload.absent,
  })
  return response.data
}

export async function saveFacultySessionAttendance(payload) {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    if (mockStore?.saveMockSessionAttendance) {
      return mockStore.saveMockSessionAttendance(payload)
    }
  }

  const response = await apiClient.post('/faculty/attendance/session', {
    section: payload.section,
    subjectCode: payload.subjectCode,
    date: payload.date,
    timeSlot: payload.timeSlot,
    records: payload.records,
  })
  return response.data
}

export async function updateFacultyMarks(payload) {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    if (mockStore?.updateMockMarksRecord) {
      return mockStore.updateMockMarksRecord(payload)
    }
  }

  const response = await apiClient.patch('/faculty/marks', {
    studentRollNumber: payload.studentRollNumber,
    subjectCode: payload.subjectCode,
    semester: payload.semester,
    obtained: payload.obtained,
    max: payload.max,
  })
  return response.data
}
