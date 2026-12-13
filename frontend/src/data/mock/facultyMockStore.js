import academicCalendar from '../academicCalendar'

const SESSION_STORAGE_KEY = 'abes-erp-faculty-mock-v1'

const INITIAL_FACULTY_DATA = {
  isDemoData: true,
  profile: {
    employeeCode: 'FAC-CSE-204',
    fullName: 'Dr. Aarav Sharma',
    initials: 'AS',
    designation: 'Associate Professor',
    department: 'Computer Science & Engineering (Cluster-2)',
    email: 'aarav.sharma.demo@abes.ac.in',
    phone: '+91-90000-00001',
    officeRoom: 'KC-FF-312',
    joiningDate: '12 Aug 2021',
    experience: '8 Years',
    qualification: 'Ph.D. (Computer Science & Engineering), M.Tech, B.Tech',
  },
  assignments: [
    {
      id: 'assign-cse24-25cs301',
      section: 'CSE-24',
      group: 'All',
      subjectCode: '25CS301',
      subjectName: 'Object Oriented Programming Paradigm',
      type: 'Theory',
    },
    {
      id: 'assign-cse24-25cs351',
      section: 'CSE-24',
      group: 'G2',
      subjectCode: '25CS351',
      subjectName: 'Object Oriented Programming Paradigm Lab',
      type: 'Lab',
    },
    {
      id: 'assign-cse22-25cs301',
      section: 'CSE-22',
      group: 'All',
      subjectCode: '25CS301',
      subjectName: 'Object Oriented Programming Paradigm',
      type: 'Theory',
    },
    {
      id: 'assign-cse25-25cs303',
      section: 'CSE-25',
      group: 'All',
      subjectCode: '25CS303',
      subjectName: 'Advance Data Structure',
      type: 'Theory',
    },
  ],
  timetable: {
    scheduleByDay: {
      Monday: [
        {
          period: 1,
          time: '08.50-09.40',
          code: '25CS301',
          subject: 'Object Oriented Programming Paradigm',
          section: 'CSE-22',
          room: 'KC-FF-402',
          type: 'Theory',
        },
        {
          period: 3,
          time: '10.40-11.30',
          code: '25CS303',
          subject: 'Advance Data Structure',
          section: 'CSE-25',
          room: 'KC-FF-407',
          type: 'Theory',
        },
        {
          period: 6,
          time: '2.00-2.50',
          code: '25CS301',
          subject: 'Object Oriented Programming Paradigm',
          section: 'CSE-24',
          room: 'KC-FF-405',
          type: 'Theory',
        },
      ],
      Tuesday: [
        {
          period: 2,
          time: '09.40-10.30',
          code: '25CS301',
          subject: 'Object Oriented Programming Paradigm',
          section: 'CSE-24',
          room: 'KC-FF-405',
          type: 'Theory',
        },
        {
          period: 5,
          time: '12.20-1.10',
          code: '25CS303',
          subject: 'Advance Data Structure',
          section: 'CSE-25',
          room: 'KC-FF-407',
          type: 'Theory',
        },
        {
          period: 7,
          time: '2.50-3.40',
          code: '25CS301',
          subject: 'Object Oriented Programming Paradigm',
          section: 'CSE-22',
          room: 'KC-FF-402',
          type: 'Theory',
        },
      ],
      Wednesday: [
        {
          period: 1,
          time: '08.50-09.40',
          code: '25CS351',
          subject: 'Object Oriented Programming Paradigm Lab',
          section: 'CSE-24 (G2)',
          room: 'LAB 9',
          type: 'Lab',
        },
        {
          period: 2,
          time: '09.40-10.30',
          code: '25CS351',
          subject: 'Object Oriented Programming Paradigm Lab',
          section: 'CSE-24 (G2)',
          room: 'LAB 9',
          type: 'Lab',
        },
        {
          period: 5,
          time: '12.20-1.10',
          code: '25CS301',
          subject: 'Object Oriented Programming Paradigm',
          section: 'CSE-24',
          room: 'KC-FF-405',
          type: 'Theory',
        },
      ],
      Thursday: [
        {
          period: 2,
          time: '09.40-10.30',
          code: '25CS301',
          subject: 'Object Oriented Programming Paradigm',
          section: 'CSE-22',
          room: 'KC-FF-402',
          type: 'Theory',
        },
        {
          period: 4,
          time: '11.30-12.20',
          code: '25CS303',
          subject: 'Advance Data Structure',
          section: 'CSE-25',
          room: 'KC-FF-407',
          type: 'Theory',
        },
        {
          period: 5,
          time: '12.20-1.10',
          code: '25CS303',
          subject: 'Advance Data Structure',
          section: 'CSE-25',
          room: 'KC-FF-407',
          type: 'Theory',
        },
      ],
      Friday: [
        {
          period: 1,
          time: '08.50-09.40',
          code: '25CS301',
          subject: 'Object Oriented Programming Paradigm',
          section: 'CSE-24',
          room: 'KC-FF-405',
          type: 'Theory',
        },
        {
          period: 6,
          time: '2.00-2.50',
          code: '25CS301',
          subject: 'Object Oriented Programming Paradigm',
          section: 'CSE-22',
          room: 'KC-FF-402',
          type: 'Theory',
        },
      ],
    },
  },
  rosters: {
    'CSE-24::25CS301': [
      {
        rollNumber: '2025B01019001',
        fullName: 'Ananya Verma',
        attendance: { total: 48, present: 44, absent: 4 },
        marks: { semester: 'Semester III', assessment: 'Mid Term 1', obtained: 14, max: 15 },
      },
      {
        rollNumber: '2025B01019002',
        fullName: 'Rohan Gupta',
        attendance: { total: 48, present: 41, absent: 7 },
        marks: { semester: 'Semester III', assessment: 'Mid Term 1', obtained: 12, max: 15 },
      },
      {
        rollNumber: '2025B01019003',
        fullName: 'Ishita Singh',
        attendance: { total: 48, present: 46, absent: 2 },
        marks: { semester: 'Semester III', assessment: 'Mid Term 1', obtained: 15, max: 15 },
      },
      {
        rollNumber: '2025B01019004',
        fullName: 'Kabir Mehta',
        attendance: { total: 48, present: 35, absent: 13 },
        marks: { semester: 'Semester III', assessment: 'Mid Term 1', obtained: 9, max: 15 },
      },
      {
        rollNumber: '2025B01019005',
        fullName: 'Sneha Tiwari',
        attendance: { total: 48, present: 43, absent: 5 },
        marks: { semester: 'Semester III', assessment: 'Mid Term 1', obtained: 13, max: 15 },
      },
    ],
    'CSE-24::25CS351': [
      {
        rollNumber: '2025B01019001',
        fullName: 'Ananya Verma',
        attendance: { total: 18, present: 17, absent: 1 },
        marks: { semester: 'Semester III', assessment: 'Lab Evaluation 1', obtained: 14, max: 15 },
      },
      {
        rollNumber: '2025B01019002',
        fullName: 'Rohan Gupta',
        attendance: { total: 18, present: 16, absent: 2 },
        marks: { semester: 'Semester III', assessment: 'Lab Evaluation 1', obtained: 13, max: 15 },
      },
      {
        rollNumber: '2025B01019003',
        fullName: 'Ishita Singh',
        attendance: { total: 18, present: 18, absent: 0 },
        marks: { semester: 'Semester III', assessment: 'Lab Evaluation 1', obtained: 15, max: 15 },
      },
    ],
    'CSE-22::25CS301': [
      {
        rollNumber: '2025B01017001',
        fullName: 'Aditya Nair',
        attendance: { total: 46, present: 42, absent: 4 },
        marks: { semester: 'Semester III', assessment: 'Mid Term 1', obtained: 13, max: 15 },
      },
      {
        rollNumber: '2025B01017002',
        fullName: 'Meera Joshi',
        attendance: { total: 46, present: 44, absent: 2 },
        marks: { semester: 'Semester III', assessment: 'Mid Term 1', obtained: 14, max: 15 },
      },
      {
        rollNumber: '2025B01017003',
        fullName: 'Siddharth Rao',
        attendance: { total: 46, present: 36, absent: 10 },
        marks: { semester: 'Semester III', assessment: 'Mid Term 1', obtained: 10, max: 15 },
      },
    ],
    'CSE-25::25CS303': [
      {
        rollNumber: '2025B01020001',
        fullName: 'Priya Bansal',
        attendance: { total: 50, present: 47, absent: 3 },
        marks: { semester: 'Semester III', assessment: 'Mid Term 1', obtained: 15, max: 15 },
      },
      {
        rollNumber: '2025B01020002',
        fullName: 'Vikram Chauhan',
        attendance: { total: 50, present: 39, absent: 11 },
        marks: { semester: 'Semester III', assessment: 'Mid Term 1', obtained: 11, max: 15 },
      },
      {
        rollNumber: '2025B01020003',
        fullName: 'Neha Kulkarni',
        attendance: { total: 50, present: 45, absent: 5 },
        marks: { semester: 'Semester III', assessment: 'Mid Term 1', obtained: 13, max: 15 },
      },
    ],
  },
  calendar: academicCalendar,
  lockedAttendanceSessions: {},
}

let inMemoryStore = null

function loadStore() {
  if (inMemoryStore) return inMemoryStore
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (raw) {
      inMemoryStore = JSON.parse(raw)
      return inMemoryStore
    }
  } catch {
    // Ignore sessionStorage errors
  }
  inMemoryStore = structuredClone(INITIAL_FACULTY_DATA)
  return inMemoryStore
}

function saveStore(nextStore) {
  inMemoryStore = nextStore
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextStore))
  } catch {
    // Ignore sessionStorage errors
  }
}

export function getMockFacultyDashboard() {
  return structuredClone(loadStore())
}

export function updateMockAttendanceRecord({
  section,
  subjectCode,
  studentRollNumber,
  total,
  present,
  absent,
}) {
  const store = structuredClone(loadStore())
  const key = `${section}::${subjectCode}`
  const roster = store.rosters[key]
  if (!roster) {
    throw new Error(`No roster found for ${section} (${subjectCode})`)
  }
  const student = roster.find((item) => item.rollNumber === studentRollNumber)
  if (!student) {
    throw new Error(`Student ${studentRollNumber} not found`)
  }
  if (present + absent !== total) {
    throw new Error('Present + Absent must equal Total lectures')
  }
  student.attendance = { total, present, absent }
  saveStore(store)
  return structuredClone(student)
}

export function saveMockSessionAttendance({ section, subjectCode, date, timeSlot, records }) {
  const store = structuredClone(loadStore())
  const key = `${section}::${subjectCode}`
  const roster = store.rosters[key]
  if (!roster) {
    throw new Error(`No roster found for ${section} (${subjectCode})`)
  }
  if (!store.lockedAttendanceSessions) {
    store.lockedAttendanceSessions = {}
  }
  const sessionKey = `${key}::${date}::${timeSlot || 'default'}`
  if (store.lockedAttendanceSessions[sessionKey]) {
    throw new Error(
      `Attendance for ${section} (${subjectCode}) on ${date}${timeSlot ? ` (${timeSlot})` : ''} is already locked.`
    )
  }

  const recordMap = new Map(records.map((r) => [r.rollNumber, r.status]))
  roster.forEach((student) => {
    const status = recordMap.get(student.rollNumber) ?? 'A'
    if (status === 'P') {
      student.attendance.present += 1
      student.attendance.total += 1
    } else if (status === 'A') {
      student.attendance.absent += 1
      student.attendance.total += 1
    } else if (status === 'E') {
      student.attendance.exempt = (student.attendance.exempt || 0) + 1
    }
  })

  const summary = records.reduce(
    (acc, r) => {
      if (r.status === 'P') acc.present += 1
      else if (r.status === 'E') acc.exempt += 1
      else acc.absent += 1
      return acc
    },
    { present: 0, absent: 0, exempt: 0 }
  )

  store.lockedAttendanceSessions[sessionKey] = {
    date,
    timeSlot: timeSlot || '',
    lockedAt: new Date().toISOString(),
    records: Object.fromEntries(records.map((r) => [r.rollNumber, r.status])),
    summary,
  }

  saveStore(store)
  return structuredClone(store.lockedAttendanceSessions[sessionKey])
}

export function updateMockMarksRecord({ section, subjectCode, studentRollNumber, obtained, max }) {
  const store = structuredClone(loadStore())
  const key = `${section}::${subjectCode}`
  const roster = store.rosters[key]
  if (!roster) {
    throw new Error(`No roster found for ${section} (${subjectCode})`)
  }
  const student = roster.find((item) => item.rollNumber === studentRollNumber)
  if (!student) {
    throw new Error(`Student ${studentRollNumber} not found`)
  }
  if (obtained < 0 || obtained > max) {
    throw new Error('Obtained marks must be between 0 and max marks')
  }
  student.marks = { ...student.marks, obtained, max }
  saveStore(store)
  return structuredClone(student)
}

export function resetMockFacultyStore() {
  inMemoryStore = structuredClone(INITIAL_FACULTY_DATA)
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    // Ignore
  }
  return structuredClone(inMemoryStore)
}
