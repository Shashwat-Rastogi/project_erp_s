import apiClient from './apiClient'

const MOCK_STORE_PATH = '/src/data/mock/facultyMockStore.js'
const USE_LOCAL_MOCK =
  import.meta.env.DEV && import.meta.env.VITE_USE_LOCAL_STUDENT_DATA === 'true'

async function loadMockStore() {
  if (!USE_LOCAL_MOCK) return null
  return import(/* @vite-ignore */ MOCK_STORE_PATH)
}

/**
 * Faculty service abstraction:
 * - In local demo mode (`DEV` + `VITE_USE_LOCAL_STUDENT_DATA=true`), uses the isolated
 *   synthetic mock store so synthetic data is never bundled into production `dist/`.
 * - Otherwise delegates to the live NestJS Faculty API via `apiClient`.
 */
export async function getFacultyDashboardData() {
  if (USE_LOCAL_MOCK) {
    const mockStore = await loadMockStore()
    if (mockStore?.getMockFacultyDashboard) {
      return mockStore.getMockFacultyDashboard()
    }
  }

  const [meRes, timetableRes, calendarRes] = await Promise.all([
    apiClient.get('/faculty/me'),
    apiClient.get('/faculty/timetable'),
    apiClient.get('/faculty/calendar'),
  ])

  const me = meRes.data
  const assignments = me.assignments || []

  const studentLists = await Promise.all(
    assignments.map((a) =>
      apiClient
        .get('/faculty/students', {
          params: { section: a.section, subjectCode: a.subjectCode },
        })
        .then((res) => [a.id, res.data?.students || []])
        .catch(() => [a.id, []])
    )
  )

  return {
    isDemoData: false,
    profile: {
      employeeCode: me.employeeCode,
      fullName: me.fullName,
      initials: (me.fullName || 'F')
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      department: me.department,
      email: me.email,
    },
    assignments,
    timetable: timetableRes.data || { scheduleByDay: {} },
    studentsByAssignment: Object.fromEntries(studentLists),
    calendar: calendarRes.data?.events || [],
  }
}

export async function updateFacultyAttendance(payload) {
  if (USE_LOCAL_MOCK) {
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
  if (USE_LOCAL_MOCK) {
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
  if (USE_LOCAL_MOCK) {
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
