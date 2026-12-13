const STORAGE_KEY = 'abes-erp-admin-mock-v1'
const ROLE_STORAGE_KEY = 'abes-erp-admin-preview-role'
const CURRENT_SCHEMA_VERSION = 6

const NOW_ISO = '2026-12-14T00:00:00.000Z'

const INITIAL_ADMIN_DATA = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  isDemoData: true,
  activeSession: '2026-27 (ODD)',
  identities: {
    SUPER_ADMIN: {
      employeeCode: 'ADM-SUP-001',
      fullName: 'Dr. Rajesh Verma',
      role: 'SUPER_ADMIN',
      roleLabel: 'Super Admin',
      departmentCode: null,
      departmentName: 'All Departments (College-Wide)',
    },
    DEPARTMENT_ADMIN: {
      employeeCode: 'ADM-CSE-002',
      fullName: 'Prof. Meenakshi Nair',
      role: 'DEPARTMENT_ADMIN',
      roleLabel: 'Department Admin',
      departmentCode: 'CSE',
      departmentName: 'Computer Science & Engineering',
    },
  },
  departments: [
    {
      id: 'dept-cse',
      code: 'CSE',
      name: 'Computer Science & Engineering',
      description: 'Core computing, software engineering, and systems programs.',
      branch: 'B.Tech CSE',
      studentsCount: 720,
      facultyCount: 42,
      activeClasses: 12,
      pendingTasks: 4,
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'dept-it',
      code: 'IT',
      name: 'Information Technology',
      description: 'Enterprise software, web systems, and information security programs.',
      branch: 'B.Tech IT',
      studentsCount: 360,
      facultyCount: 21,
      activeClasses: 6,
      pendingTasks: 2,
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'dept-ece',
      code: 'ECE',
      name: 'Electronics & Communication Engineering',
      description: 'VLSI, embedded systems, and communication engineering programs.',
      branch: 'B.Tech ECE',
      studentsCount: 300,
      facultyCount: 19,
      activeClasses: 5,
      pendingTasks: 1,
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  branches: [
    {
      id: 'branch-cse-btech',
      departmentId: 'dept-cse',
      code: 'BTECH-CSE',
      name: 'B.Tech Computer Science & Engineering',
      durationYears: 4,
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'branch-it-btech',
      departmentId: 'dept-it',
      code: 'BTECH-IT',
      name: 'B.Tech Information Technology',
      durationYears: 4,
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'branch-ece-btech',
      departmentId: 'dept-ece',
      code: 'BTECH-ECE',
      name: 'B.Tech Electronics & Communication Engineering',
      durationYears: 4,
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  academicSessions: [
    {
      id: 'sess-2026-27-odd',
      name: '2026-27',
      startYear: 2026,
      endYear: 2027,
      term: 'ODD',
      startDate: '2026-07-15',
      endDate: '2026-12-20',
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'sess-2025-26-even',
      name: '2025-26',
      startYear: 2025,
      endYear: 2026,
      term: 'EVEN',
      startDate: '2026-01-10',
      endDate: '2026-05-30',
      isActive: false,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  classes: [
    {
      id: 'class-cse-a-y2-s3',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-cse',
      branchId: 'branch-cse-btech',
      academicYear: 2,
      semester: 3,
      sectionCode: 'CSE-A',
      displayName: 'CSE Section A',
      coordinatorFacultyId: null,
      room: 'AB1-201',
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'class-it-a-y2-s3',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-it',
      branchId: 'branch-it-btech',
      academicYear: 2,
      semester: 3,
      sectionCode: 'IT-A',
      displayName: 'IT Section A',
      coordinatorFacultyId: null,
      room: 'AB2-104',
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  groups: [
    {
      id: 'grp-cse-a-g1',
      classId: 'class-cse-a-y2-s3',
      name: 'G1',
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'grp-cse-a-g2',
      classId: 'class-cse-a-y2-s3',
      name: 'G2',
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  subjects: [
    {
      id: 'sub-cse-301',
      code: 'SUB-CSE-301',
      name: 'Data Structures & Algorithms',
      description: 'Linear and non-linear data structures, hashing, and graph algorithms.',
      departmentId: 'dept-cse',
      branchId: 'branch-cse-btech',
      semester: 3,
      credits: 4,
      maxMarks: 100,
      subjectType: 'THEORY',
      offeredClassIds: ['class-cse-a-y2-s3'],
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'sub-cse-302',
      code: 'SUB-CSE-302',
      name: 'Data Structures Lab',
      description: 'Practical implementation of trees, graphs, and sorting algorithms.',
      departmentId: 'dept-cse',
      branchId: 'branch-cse-btech',
      semester: 3,
      credits: 2,
      maxMarks: 50,
      subjectType: 'LAB',
      offeredClassIds: ['class-cse-a-y2-s3'],
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'sub-it-301',
      code: 'SUB-IT-301',
      name: 'Computer Networks',
      description: 'OSI/TCP-IP layers, routing protocols, and network fundamentals.',
      departmentId: 'dept-it',
      branchId: 'branch-it-btech',
      semester: 3,
      credits: 4,
      maxMarks: 100,
      subjectType: 'THEORY',
      offeredClassIds: ['class-it-a-y2-s3'],
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  faculty: [
    {
      id: 'fac-adm-101',
      employeeCode: 'FAC-ADM-101',
      fullName: 'Dr. Vikramaditya Sen',
      email: 'vikram.sen.demo@abes.ac.in',
      phone: '+91 98110 10001',
      designation: 'Professor',
      departmentId: 'dept-cse',
      qualification: 'Ph.D. (Computer Science)',
      officeRoom: 'AB1-304',
      joiningDate: '2019-08-10',
      employmentType: 'FULL_TIME',
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'fac-adm-102',
      employeeCode: 'FAC-ADM-102',
      fullName: 'Prof. Kavita Iyer',
      email: 'kavita.iyer.demo@abes.ac.in',
      phone: '+91 98110 10002',
      designation: 'Assistant Professor',
      departmentId: 'dept-cse',
      qualification: 'M.Tech (CSE)',
      officeRoom: 'AB1-308',
      joiningDate: '2022-01-17',
      employmentType: 'FULL_TIME',
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'fac-adm-103',
      employeeCode: 'FAC-ADM-103',
      fullName: 'Dr. Manish Tiwari',
      email: 'manish.tiwari.demo@abes.ac.in',
      phone: '+91 98110 10003',
      designation: 'Associate Professor',
      departmentId: 'dept-it',
      qualification: 'Ph.D. (Information Technology)',
      officeRoom: 'AB2-210',
      joiningDate: '2020-07-05',
      employmentType: 'FULL_TIME',
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  students: [
    {
      id: 'stu-adm-201',
      rollNumber: '2025ADM1001',
      admissionNo: 'ADM/2025/1001',
      fullName: 'Aarav Malhotra',
      email: 'aarav.malhotra.demo@abes.ac.in',
      phone: '+91 99110 20001',
      departmentId: 'dept-cse',
      branchId: 'branch-cse-btech',
      sessionId: 'sess-2026-27-odd',
      academicYear: 2,
      semester: 3,
      classId: 'class-cse-a-y2-s3',
      groupName: 'G1',
      enrolledSubjectIds: ['sub-cse-301', 'sub-cse-302'],
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'stu-adm-202',
      rollNumber: '2025ADM1002',
      admissionNo: 'ADM/2025/1002',
      fullName: 'Diya Kapoor',
      email: 'diya.kapoor.demo@abes.ac.in',
      phone: '+91 99110 20002',
      departmentId: 'dept-cse',
      branchId: 'branch-cse-btech',
      sessionId: 'sess-2026-27-odd',
      academicYear: 2,
      semester: 3,
      classId: 'class-cse-a-y2-s3',
      groupName: 'G2',
      enrolledSubjectIds: ['sub-cse-301', 'sub-cse-302'],
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'stu-adm-203',
      rollNumber: '2025ADM2001',
      admissionNo: 'ADM/2025/2001',
      fullName: 'Pranav Joshi',
      email: 'pranav.joshi.demo@abes.ac.in',
      phone: '+91 99110 20003',
      departmentId: 'dept-it',
      branchId: 'branch-it-btech',
      sessionId: 'sess-2026-27-odd',
      academicYear: 2,
      semester: 3,
      classId: 'class-it-a-y2-s3',
      groupName: '',
      enrolledSubjectIds: ['sub-it-301'],
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  studentEnrollments: [
    {
      id: 'enr-adm-201-1',
      studentId: 'stu-adm-201',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-cse',
      branchId: 'branch-cse-btech',
      academicYear: 2,
      semester: 3,
      classId: 'class-cse-a-y2-s3',
      groupId: 'grp-cse-a-g1',
      startDate: '2026-07-15',
      endDate: null,
      status: 'ACTIVE',
      transferReason: 'Initial Admission',
      createdAt: NOW_ISO,
    },
    {
      id: 'enr-adm-202-1',
      studentId: 'stu-adm-202',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-cse',
      branchId: 'branch-cse-btech',
      academicYear: 2,
      semester: 3,
      classId: 'class-cse-a-y2-s3',
      groupId: 'grp-cse-a-g2',
      startDate: '2026-07-15',
      endDate: null,
      status: 'ACTIVE',
      transferReason: 'Initial Admission',
      createdAt: NOW_ISO,
    },
    {
      id: 'enr-adm-203-1',
      studentId: 'stu-adm-203',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-it',
      branchId: 'branch-it-btech',
      academicYear: 2,
      semester: 3,
      classId: 'class-it-a-y2-s3',
      groupId: null,
      startDate: '2026-07-15',
      endDate: null,
      status: 'ACTIVE',
      transferReason: 'Initial Admission',
      createdAt: NOW_ISO,
    },
  ],
  facultyAllocations: [
    {
      id: 'alloc-cse-301-all',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-cse',
      branchId: 'branch-cse-btech',
      classId: 'class-cse-a-y2-s3',
      semester: 3,
      groupId: null,
      groupName: 'All',
      subjectId: 'sub-cse-301',
      facultyId: 'fac-adm-101',
      isActive: true,
      allocatedAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'alloc-cse-302-g1',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-cse',
      branchId: 'branch-cse-btech',
      classId: 'class-cse-a-y2-s3',
      semester: 3,
      groupId: 'grp-cse-a-g1',
      groupName: 'G1',
      subjectId: 'sub-cse-302',
      facultyId: 'fac-adm-102',
      isActive: true,
      allocatedAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  pendingTasks: [
    {
      id: 'task-1',
      departmentCode: 'CSE',
      title: 'Verify Odd Semester Faculty Workload Allocations',
      category: 'Faculty Allocation',
    },
    {
      id: 'task-2',
      departmentCode: 'CSE',
      title: 'Review Attendance Correction Requests (2 Pending)',
      category: 'Attendance',
    },
    {
      id: 'task-3',
      departmentCode: 'IT',
      title: 'Approve Section Transfer Request',
      category: 'Student Management',
    },
    {
      id: 'task-4',
      departmentCode: 'ECE',
      title: 'Confirm Lab Group G1/G2 Capacity',
      category: 'Class & Section',
    },
  ],
  timetableSlots: [
    {
      id: 'tt-cse-mon-p1',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-cse',
      branchId: 'branch-cse-btech',
      classId: 'class-cse-a-y2-s3',
      groupId: null,
      subjectId: 'sub-cse-301',
      facultyId: 'fac-adm-101',
      room: 'KC-FF-405',
      dayOfWeek: 'MON',
      startTime: '08:50',
      endTime: '09:40',
      periodNumber: 1,
      slotType: 'LECTURE',
      status: 'PUBLISHED',
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'tt-cse-mon-p3',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-cse',
      branchId: 'branch-cse-btech',
      classId: 'class-cse-a-y2-s3',
      groupId: 'grp-cse-a-g1',
      subjectId: 'sub-cse-302',
      facultyId: 'fac-adm-102',
      room: 'LAB-10',
      dayOfWeek: 'MON',
      startTime: '10:40',
      endTime: '12:20',
      periodNumber: 3,
      slotType: 'LAB',
      status: 'PUBLISHED',
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'tt-cse-tue-p2',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-cse',
      branchId: 'branch-cse-btech',
      classId: 'class-cse-a-y2-s3',
      groupId: null,
      subjectId: 'sub-cse-301',
      facultyId: 'fac-adm-101',
      room: 'KC-FF-405',
      dayOfWeek: 'TUE',
      startTime: '09:40',
      endTime: '10:30',
      periodNumber: 2,
      slotType: 'LECTURE',
      status: 'DRAFT',
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'tt-it-mon-p1',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-it',
      branchId: 'branch-it-btech',
      classId: 'class-it-a-y2-s3',
      groupId: null,
      subjectId: 'sub-it-301',
      facultyId: 'fac-adm-103',
      room: 'AB2-204',
      dayOfWeek: 'MON',
      startTime: '08:50',
      endTime: '09:40',
      periodNumber: 1,
      slotType: 'LECTURE',
      status: 'PUBLISHED',
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  timetableVersions: [
    {
      id: 'tt-ver-cse-v1',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-cse',
      classId: 'class-cse-a-y2-s3',
      versionNumber: 1,
      status: 'PUBLISHED',
      slotCount: 2,
      publishedBy: 'Dr. Rajesh Verma',
      publishedAt: NOW_ISO,
      notes: 'Initial Odd Semester 2026-27 baseline schedule',
    },
    {
      id: 'tt-ver-it-v1',
      sessionId: 'sess-2026-27-odd',
      departmentId: 'dept-it',
      classId: 'class-it-a-y2-s3',
      versionNumber: 1,
      status: 'PUBLISHED',
      slotCount: 1,
      publishedBy: 'Dr. Rajesh Verma',
      publishedAt: NOW_ISO,
      notes: 'Initial IT Odd Semester 2026-27 baseline schedule',
    },
  ],
  adminAttendanceRecords: [
    {
      id: 'att-adm-1',
      studentId: 'stu-adm-201',
      departmentId: 'dept-cse',
      sessionId: 'sess-2026-27-odd',
      classId: 'class-cse-a-y2-s3',
      groupId: 'grp-cse-a-g1',
      subjectId: 'sub-cse-301',
      facultyId: 'fac-adm-101',
      timetableSlotId: 'tt-cse-mon-p1',
      attendanceDate: '2026-12-08',
      status: 'PRESENT',
      markedAt: '2026-12-08T09:15:00.000Z',
      updatedAt: '2026-12-08T09:15:00.000Z',
    },
    {
      id: 'att-adm-2',
      studentId: 'stu-adm-201',
      departmentId: 'dept-cse',
      sessionId: 'sess-2026-27-odd',
      classId: 'class-cse-a-y2-s3',
      groupId: 'grp-cse-a-g1',
      subjectId: 'sub-cse-302',
      facultyId: 'fac-adm-102',
      timetableSlotId: 'tt-cse-mon-p3',
      attendanceDate: '2026-12-08',
      status: 'ABSENT',
      markedAt: '2026-12-08T11:30:00.000Z',
      updatedAt: '2026-12-08T11:30:00.000Z',
    },
    {
      id: 'att-adm-3',
      studentId: 'stu-adm-202',
      departmentId: 'dept-cse',
      sessionId: 'sess-2026-27-odd',
      classId: 'class-cse-a-y2-s3',
      groupId: 'grp-cse-a-g2',
      subjectId: 'sub-cse-301',
      facultyId: 'fac-adm-101',
      timetableSlotId: 'tt-cse-mon-p1',
      attendanceDate: '2026-12-08',
      status: 'EXEMPT',
      markedAt: '2026-12-08T09:15:00.000Z',
      updatedAt: '2026-12-08T09:15:00.000Z',
    },
    {
      id: 'att-adm-4',
      studentId: 'stu-adm-202',
      departmentId: 'dept-cse',
      sessionId: 'sess-2026-27-odd',
      classId: 'class-cse-a-y2-s3',
      groupId: 'grp-cse-a-g2',
      subjectId: 'sub-cse-301',
      facultyId: 'fac-adm-101',
      timetableSlotId: 'tt-cse-mon-p1',
      attendanceDate: '2026-12-10',
      status: 'PRESENT',
      markedAt: '2026-12-10T09:10:00.000Z',
      updatedAt: '2026-12-10T09:10:00.000Z',
    },
    {
      id: 'att-adm-5',
      studentId: 'stu-adm-203',
      departmentId: 'dept-it',
      sessionId: 'sess-2026-27-odd',
      classId: 'class-it-a-y2-s3',
      groupId: null,
      subjectId: 'sub-it-301',
      facultyId: 'fac-adm-103',
      timetableSlotId: 'tt-it-mon-p1',
      attendanceDate: '2026-12-08',
      status: 'PRESENT',
      markedAt: '2026-12-08T09:20:00.000Z',
      updatedAt: '2026-12-08T09:20:00.000Z',
    },
  ],
  attendanceCorrections: [],
  academicCalendarEvents: [
    {
      id: 'cal-adm-1',
      sessionId: 'sess-2026-27-odd',
      title: 'Odd Semester Classes Commence',
      description: 'Formal commencement of Odd Semester 2026-27 academic classes.',
      eventType: 'ACADEMIC_EVENT',
      startDate: '2026-07-27',
      endDate: '2026-07-27',
      startTime: null,
      endTime: null,
      audience: 'ALL',
      departmentIds: [],
      isAllDay: true,
      status: 'PUBLISHED',
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
      publishedAt: NOW_ISO,
    },
    {
      id: 'cal-adm-2',
      sessionId: 'sess-2026-27-odd',
      title: 'Mid-Term Examination Window (ST-1)',
      description: 'Centralized Sessional Test 1 for B.Tech Odd Semester programs.',
      eventType: 'EXAMINATION',
      startDate: '2026-12-18',
      endDate: '2026-12-23',
      startTime: '09:30',
      endTime: '12:30',
      audience: 'STUDENTS',
      departmentIds: [],
      isAllDay: false,
      status: 'PUBLISHED',
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
      publishedAt: NOW_ISO,
    },
    {
      id: 'cal-adm-3',
      sessionId: 'sess-2026-27-odd',
      title: 'Winter Break / Institutional Holiday',
      description: 'Declared winter recess across all departments.',
      eventType: 'HOLIDAY',
      startDate: '2026-12-25',
      endDate: '2026-12-26',
      startTime: null,
      endTime: null,
      audience: 'ALL',
      departmentIds: [],
      isAllDay: true,
      status: 'PUBLISHED',
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
      publishedAt: NOW_ISO,
    },
    {
      id: 'cal-adm-4',
      sessionId: 'sess-2026-27-odd',
      title: 'End-Semester Practical Viva Schedule (Draft)',
      description: 'Tentative practical evaluation schedule pending final review.',
      eventType: 'EXAMINATION',
      startDate: '2027-01-05',
      endDate: '2027-01-10',
      startTime: null,
      endTime: null,
      audience: 'FACULTY',
      departmentIds: [],
      isAllDay: true,
      status: 'DRAFT',
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
      publishedAt: null,
    },
  ],
  adminUsers: [
    {
      id: 'usr-adm-sup-1',
      displayName: 'Dr. Rajesh Verma',
      email: 'super.admin.demo@abes.ac.in',
      username: 'rajesh.verma',
      role: 'SUPER_ADMIN',
      departmentId: null,
      linkedFacultyId: null,
      linkedStudentId: null,
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'usr-adm-dept-cse',
      displayName: 'Prof. Meenakshi Nair',
      email: 'cse.admin.demo@abes.ac.in',
      username: 'meenakshi.nair',
      role: 'DEPARTMENT_ADMIN',
      departmentId: 'dept-cse',
      linkedFacultyId: null,
      linkedStudentId: null,
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'usr-adm-fac-101',
      displayName: 'Dr. Vikramaditya Sen',
      email: 'vikram.sen.demo@abes.ac.in',
      username: 'vikram.sen',
      role: 'FACULTY',
      departmentId: 'dept-cse',
      linkedFacultyId: 'fac-adm-101',
      linkedStudentId: null,
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 'usr-adm-stu-201',
      displayName: 'Aarav Malhotra',
      email: 'aarav.malhotra.demo@abes.ac.in',
      username: 'aarav.2025adm1001',
      role: 'STUDENT',
      departmentId: 'dept-cse',
      linkedFacultyId: null,
      linkedStudentId: 'stu-adm-201',
      isActive: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  adminAuditLogs: [
    {
      id: 'audit-init-1',
      actorUserId: 'ADM-SUP-001',
      actorName: 'Dr. Rajesh Verma',
      actorRole: 'SUPER_ADMIN',
      departmentId: 'dept-cse',
      action: 'PUBLISH',
      entityType: 'TIMETABLE',
      entityId: 'tt-ver-cse-v1',
      entityLabel: 'CSE Section A • 2026-27 (ODD) v1',
      description: 'Published baseline Odd Semester 2026-27 timetable for CSE Section A.',
      previousValue: { status: 'DRAFT' },
      newValue: { status: 'PUBLISHED', versionNumber: 1, slotCount: 2 },
      timestamp: NOW_ISO,
      metadata: { source: 'seed' },
    },
    {
      id: 'audit-init-2',
      actorUserId: 'ADM-SUP-001',
      actorName: 'Dr. Rajesh Verma',
      actorRole: 'SUPER_ADMIN',
      departmentId: null,
      action: 'PUBLISH',
      entityType: 'ACADEMIC_CALENDAR',
      entityId: 'cal-adm-2',
      entityLabel: 'Mid-Term Examination Window (ST-1)',
      description: 'Published centralized ST-1 examination calendar event.',
      previousValue: { status: 'DRAFT' },
      newValue: { status: 'PUBLISHED', startDate: '2026-12-18', endDate: '2026-12-23' },
      timestamp: NOW_ISO,
      metadata: { source: 'seed' },
    },
  ],
}

function migrateStore(rawStore) {
  if (!rawStore || typeof rawStore !== 'object' || Array.isArray(rawStore)) {
    return structuredClone(INITIAL_ADMIN_DATA)
  }

  const defaults = structuredClone(INITIAL_ADMIN_DATA)
  const rawDepts = Array.isArray(rawStore.departments) ? rawStore.departments : defaults.departments

  const migratedDepartments = rawDepts.map((dept, index) => {
    const code = String(dept?.code || `DEPT${index + 1}`)
      .trim()
      .toUpperCase()
    const defaultMatch = defaults.departments.find((d) => d.code === code)
    return {
      id: dept?.id || defaultMatch?.id || `dept-${code.toLowerCase()}`,
      code,
      name: String(dept?.name || defaultMatch?.name || code).trim(),
      description: String(dept?.description ?? defaultMatch?.description ?? '').trim(),
      branch: dept?.branch || defaultMatch?.branch || `B.Tech ${code}`,
      studentsCount: Number.isFinite(dept?.studentsCount)
        ? dept.studentsCount
        : (defaultMatch?.studentsCount ?? 0),
      facultyCount: Number.isFinite(dept?.facultyCount)
        ? dept.facultyCount
        : (defaultMatch?.facultyCount ?? 0),
      activeClasses: Number.isFinite(dept?.activeClasses)
        ? dept.activeClasses
        : (defaultMatch?.activeClasses ?? 0),
      pendingTasks: Number.isFinite(dept?.pendingTasks)
        ? dept.pendingTasks
        : (defaultMatch?.pendingTasks ?? 0),
      isActive: typeof dept?.isActive === 'boolean' ? dept.isActive : true,
      createdAt: dept?.createdAt || NOW_ISO,
      updatedAt: dept?.updatedAt || NOW_ISO,
    }
  })

  let migratedBranches = Array.isArray(rawStore.branches) ? rawStore.branches : null
  if (!migratedBranches) {
    migratedBranches = migratedDepartments.map((dept) => {
      const defaultBranch = defaults.branches.find((b) => b.departmentId === dept.id)
      return (
        defaultBranch || {
          id: `branch-${dept.code.toLowerCase()}-btech`,
          departmentId: dept.id,
          code: `BTECH-${dept.code}`,
          name: dept.branch || `B.Tech ${dept.name}`,
          durationYears: 4,
          isActive: dept.isActive,
          createdAt: dept.createdAt,
          updatedAt: dept.updatedAt,
        }
      )
    })
  }

  const hasSessions =
    Array.isArray(rawStore.academicSessions) && rawStore.academicSessions.length > 0
  const hasClasses = Array.isArray(rawStore.classes) && rawStore.classes.length > 0
  const hasGroups = Array.isArray(rawStore.groups) && rawStore.groups.length > 0

  const hasSubjects = Array.isArray(rawStore.subjects) && rawStore.subjects.length > 0
  const hasFaculty = Array.isArray(rawStore.faculty) && rawStore.faculty.length > 0
  const hasStudents = Array.isArray(rawStore.students) && rawStore.students.length > 0
  const hasEnrollments =
    Array.isArray(rawStore.studentEnrollments) && rawStore.studentEnrollments.length > 0
  const hasAllocations =
    Array.isArray(rawStore.facultyAllocations) && rawStore.facultyAllocations.length > 0

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    isDemoData: true,
    activeSession: rawStore.activeSession || defaults.activeSession,
    identities: rawStore.identities || defaults.identities,
    departments: migratedDepartments,
    branches: migratedBranches,
    academicSessions: hasSessions ? rawStore.academicSessions : defaults.academicSessions,
    classes: hasClasses ? rawStore.classes : defaults.classes,
    groups: hasGroups || hasClasses ? (rawStore.groups ?? []) : defaults.groups,
    subjects: hasSubjects ? rawStore.subjects : defaults.subjects,
    faculty: hasFaculty ? rawStore.faculty : defaults.faculty,
    students: hasStudents ? rawStore.students : defaults.students,
    studentEnrollments: hasEnrollments ? rawStore.studentEnrollments : defaults.studentEnrollments,
    facultyAllocations: hasAllocations ? rawStore.facultyAllocations : defaults.facultyAllocations,
    timetableSlots: Array.isArray(rawStore.timetableSlots)
      ? rawStore.timetableSlots
      : defaults.timetableSlots,
    timetableVersions: Array.isArray(rawStore.timetableVersions)
      ? rawStore.timetableVersions
      : defaults.timetableVersions,
    adminAttendanceRecords: Array.isArray(rawStore.adminAttendanceRecords)
      ? rawStore.adminAttendanceRecords
      : defaults.adminAttendanceRecords,
    attendanceCorrections: Array.isArray(rawStore.attendanceCorrections)
      ? rawStore.attendanceCorrections
      : defaults.attendanceCorrections,
    academicCalendarEvents: Array.isArray(rawStore.academicCalendarEvents)
      ? rawStore.academicCalendarEvents
      : defaults.academicCalendarEvents,
    adminUsers: Array.isArray(rawStore.adminUsers) ? rawStore.adminUsers : defaults.adminUsers,
    adminAuditLogs: Array.isArray(rawStore.adminAuditLogs)
      ? rawStore.adminAuditLogs
      : defaults.adminAuditLogs,
    pendingTasks: Array.isArray(rawStore.pendingTasks)
      ? rawStore.pendingTasks
      : defaults.pendingTasks,
  }
}

function saveStore(nextStore) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore))
  } catch {
    // Ignore sessionStorage errors
  }
}

function loadStore() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      const needsMigration =
        !parsed ||
        typeof parsed !== 'object' ||
        parsed.schemaVersion !== CURRENT_SCHEMA_VERSION ||
        !Array.isArray(parsed.branches)
      const normalized = migrateStore(parsed)
      if (needsMigration) {
        saveStore(normalized)
      }
      return normalized
    }
  } catch {
    // Malformed JSON falls back safely to initial seed
  }
  const initial = structuredClone(INITIAL_ADMIN_DATA)
  saveStore(initial)
  return initial
}

export function getMockAdminPreviewRole() {
  try {
    const saved = sessionStorage.getItem(ROLE_STORAGE_KEY)
    if (saved === 'SUPER_ADMIN' || saved === 'DEPARTMENT_ADMIN') return saved
  } catch {
    // Ignore
  }
  return 'SUPER_ADMIN'
}

export function setMockAdminPreviewRole(role) {
  const safeRole = role === 'DEPARTMENT_ADMIN' ? 'DEPARTMENT_ADMIN' : 'SUPER_ADMIN'
  try {
    sessionStorage.setItem(ROLE_STORAGE_KEY, safeRole)
  } catch {
    // Ignore
  }
  return safeRole
}

function assertSuperAdmin(actionLabel) {
  const role = getMockAdminPreviewRole()
  if (role !== 'SUPER_ADMIN') {
    throw new Error(`Department Admin has view-only access and cannot ${actionLabel}.`)
  }
}

export function getMockAdminDashboard(requestedRole) {
  const store = loadStore()
  const activeRole = requestedRole || getMockAdminPreviewRole()
  const identity = store.identities[activeRole] || store.identities.SUPER_ADMIN

  const scopedDepartments = (
    activeRole === 'DEPARTMENT_ADMIN'
      ? store.departments.filter((d) => d.code === identity.departmentCode)
      : store.departments
  ).map((dept) => {
    const deptClassesCount = store.classes.filter(
      (c) => c.departmentId === dept.id && c.isActive
    ).length
    const deptFacultyCount = store.faculty.filter(
      (f) => f.departmentId === dept.id && f.isActive
    ).length
    const deptStudentsCount = store.students.filter(
      (s) => s.departmentId === dept.id && s.isActive
    ).length
    return {
      ...dept,
      studentsCount: store.students.length > 0 ? deptStudentsCount : dept.studentsCount,
      facultyCount: store.faculty.length > 0 ? deptFacultyCount : dept.facultyCount,
      activeClasses: store.classes.length > 0 ? deptClassesCount : dept.activeClasses,
    }
  })

  const allowedDeptIds = new Set(scopedDepartments.map((d) => d.id))
  const activeSubjectsCount = store.subjects.filter(
    (s) => allowedDeptIds.has(s.departmentId) && s.isActive
  ).length
  const activeAllocationsCount = store.facultyAllocations.filter(
    (a) => allowedDeptIds.has(a.departmentId) && a.isActive
  ).length

  const scopedTasks =
    activeRole === 'DEPARTMENT_ADMIN'
      ? store.pendingTasks.filter((t) => t.departmentCode === identity.departmentCode)
      : store.pendingTasks

  const totals = scopedDepartments.reduce(
    (acc, dept) => {
      acc.students += dept.studentsCount || 0
      acc.faculty += dept.facultyCount || 0
      acc.activeClasses += dept.activeClasses || 0
      acc.pendingTasks += dept.pendingTasks || 0
      return acc
    },
    {
      departments: scopedDepartments.length,
      students: 0,
      faculty: 0,
      activeClasses: 0,
      activeSubjects: activeSubjectsCount,
      activeAllocations: activeAllocationsCount,
      pendingTasks: 0,
    }
  )

  return {
    isDemoData: true,
    activeSession: store.activeSession,
    previewRole: activeRole,
    identity,
    totals,
    departments: structuredClone(scopedDepartments),
    pendingTasks: structuredClone(scopedTasks),
  }
}

export function getMockDepartments() {
  const store = loadStore()
  const activeRole = getMockAdminPreviewRole()
  const identity = store.identities[activeRole] || store.identities.SUPER_ADMIN

  const list =
    activeRole === 'DEPARTMENT_ADMIN'
      ? store.departments.filter((d) => d.code === identity.departmentCode)
      : store.departments

  return structuredClone(
    list.map((dept) => ({
      ...dept,
      branchCount: store.branches.filter((b) => b.departmentId === dept.id).length,
    }))
  )
}

export function getMockDepartmentById(id) {
  const store = loadStore()
  const dept = store.departments.find((d) => d.id === id)
  if (!dept) return null

  const activeRole = getMockAdminPreviewRole()
  const identity = store.identities[activeRole] || store.identities.SUPER_ADMIN
  if (activeRole === 'DEPARTMENT_ADMIN' && dept.code !== identity.departmentCode) {
    throw new Error(`Access restricted: Department Admin can only view ${identity.departmentCode}.`)
  }

  return structuredClone({
    ...dept,
    branchCount: store.branches.filter((b) => b.departmentId === dept.id).length,
  })
}

export function createMockDepartment(data) {
  assertSuperAdmin('create departments')
  const store = loadStore()
  const code = String(data?.code || '')
    .trim()
    .toUpperCase()
  const name = String(data?.name || '').trim()
  const description = String(data?.description || '').trim()

  if (!code) throw new Error('Department code is required.')
  if (!name) throw new Error('Department name is required.')

  if (store.departments.some((d) => d.code.toUpperCase() === code)) {
    throw new Error(`Department code "${code}" already exists.`)
  }
  if (store.departments.some((d) => d.name.toLowerCase() === name.toLowerCase())) {
    throw new Error(`Department name "${name}" already exists.`)
  }

  const now = new Date().toISOString()
  const newDept = {
    id: `dept-${code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
    code,
    name,
    description,
    branch: '',
    studentsCount: 0,
    facultyCount: 0,
    activeClasses: 0,
    pendingTasks: 0,
    isActive: data?.isActive !== false,
    createdAt: now,
    updatedAt: now,
  }

  store.departments.push(newDept)
  appendAuditLog(store, {
    departmentId: newDept.id,
    action: 'CREATE',
    entityType: 'DEPARTMENT',
    entityId: newDept.id,
    entityLabel: `${newDept.code} — ${newDept.name}`,
    description: `Created department ${newDept.code}.`,
    previousValue: null,
    newValue: { code: newDept.code, name: newDept.name, isActive: newDept.isActive },
  })
  saveStore(store)
  return structuredClone({ ...newDept, branchCount: 0 })
}

export function updateMockDepartment(id, data) {
  assertSuperAdmin('edit departments')
  const store = loadStore()
  const idx = store.departments.findIndex((d) => d.id === id)
  if (idx === -1) throw new Error('Department not found.')

  const existing = store.departments[idx]
  const code = String(data?.code ?? existing.code)
    .trim()
    .toUpperCase()
  const name = String(data?.name ?? existing.name).trim()
  const description = String(data?.description ?? existing.description ?? '').trim()

  if (!code) throw new Error('Department code is required.')
  if (!name) throw new Error('Department name is required.')

  if (store.departments.some((d) => d.id !== id && d.code.toUpperCase() === code)) {
    throw new Error(`Department code "${code}" already exists.`)
  }
  if (store.departments.some((d) => d.id !== id && d.name.toLowerCase() === name.toLowerCase())) {
    throw new Error(`Department name "${name}" already exists.`)
  }

  store.departments[idx] = {
    ...existing,
    code,
    name,
    description,
    isActive: typeof data?.isActive === 'boolean' ? data.isActive : existing.isActive,
    updatedAt: new Date().toISOString(),
  }
  appendAuditLog(store, {
    departmentId: id,
    action: 'UPDATE',
    entityType: 'DEPARTMENT',
    entityId: id,
    entityLabel: `${code} — ${name}`,
    description: `Updated department ${code}.`,
    previousValue: { code: existing.code, name: existing.name },
    newValue: { code, name },
  })
  saveStore(store)
  return structuredClone({
    ...store.departments[idx],
    branchCount: store.branches.filter((b) => b.departmentId === id).length,
  })
}

export function setMockDepartmentStatus(id, isActive) {
  assertSuperAdmin('change department status')
  const store = loadStore()
  const idx = store.departments.findIndex((d) => d.id === id)
  if (idx === -1) throw new Error('Department not found.')

  const prevDept = store.departments[idx]
  store.departments[idx] = {
    ...prevDept,
    isActive: Boolean(isActive),
    updatedAt: new Date().toISOString(),
  }
  appendAuditLog(store, {
    departmentId: id,
    action: isActive ? 'ACTIVATE' : 'DEACTIVATE',
    entityType: 'DEPARTMENT',
    entityId: id,
    entityLabel: `${prevDept.code} — ${prevDept.name}`,
    description: `${isActive ? 'Activated' : 'Deactivated'} department ${prevDept.code}.`,
    previousValue: { isActive: prevDept.isActive },
    newValue: { isActive: Boolean(isActive) },
  })
  saveStore(store)
  return structuredClone({
    ...store.departments[idx],
    branchCount: store.branches.filter((b) => b.departmentId === id).length,
  })
}

export function getMockBranches(departmentId) {
  const store = loadStore()
  const activeRole = getMockAdminPreviewRole()
  const identity = store.identities[activeRole] || store.identities.SUPER_ADMIN

  let allowedDeptIds = null
  if (activeRole === 'DEPARTMENT_ADMIN') {
    const ownDept = store.departments.find((d) => d.code === identity.departmentCode)
    if (!ownDept) return []
    if (departmentId && departmentId !== ownDept.id) {
      throw new Error(
        `Access restricted: Department Admin can only view ${identity.departmentCode}.`
      )
    }
    allowedDeptIds = new Set([ownDept.id])
  }

  const list = store.branches.filter((b) => {
    if (allowedDeptIds && !allowedDeptIds.has(b.departmentId)) return false
    if (departmentId && b.departmentId !== departmentId) return false
    return true
  })

  return structuredClone(list)
}

export function createMockBranch(data) {
  assertSuperAdmin('create branches')
  const store = loadStore()
  const departmentId = String(data?.departmentId || '').trim()
  const code = String(data?.code || '')
    .trim()
    .toUpperCase()
  const name = String(data?.name || '').trim()
  const durationYears = Number(data?.durationYears)

  const dept = store.departments.find((d) => d.id === departmentId)
  if (!dept) throw new Error('Please select a valid department.')
  if (!code) throw new Error('Branch code is required.')
  if (!name) throw new Error('Branch name is required.')
  if (!Number.isInteger(durationYears) || durationYears < 1 || durationYears > 10) {
    throw new Error('Duration in years must be a positive whole number (1–10).')
  }

  if (
    store.branches.some((b) => b.departmentId === departmentId && b.code.toUpperCase() === code)
  ) {
    throw new Error(`Branch code "${code}" already exists in ${dept.code}.`)
  }

  const now = new Date().toISOString()
  const newBranch = {
    id: `branch-${code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
    departmentId,
    code,
    name,
    durationYears,
    isActive: data?.isActive !== false,
    createdAt: now,
    updatedAt: now,
  }

  store.branches.push(newBranch)
  saveStore(store)
  return structuredClone(newBranch)
}

export function updateMockBranch(id, data) {
  assertSuperAdmin('edit branches')
  const store = loadStore()
  const idx = store.branches.findIndex((b) => b.id === id)
  if (idx === -1) throw new Error('Branch not found.')

  const existing = store.branches[idx]
  const departmentId = String(data?.departmentId ?? existing.departmentId).trim()
  const code = String(data?.code ?? existing.code)
    .trim()
    .toUpperCase()
  const name = String(data?.name ?? existing.name).trim()
  const durationYears = Number(data?.durationYears ?? existing.durationYears)

  const dept = store.departments.find((d) => d.id === departmentId)
  if (!dept) throw new Error('Please select a valid department.')
  if (departmentId !== existing.departmentId) {
    const hasLinkedRecords =
      store.classes.some((c) => c.branchId === id) || store.students.some((s) => s.branchId === id)
    if (hasLinkedRecords) {
      throw new Error('Cannot reassign branch to a different department while records are linked.')
    }
  }
  if (!code) throw new Error('Branch code is required.')
  if (!name) throw new Error('Branch name is required.')
  if (!Number.isInteger(durationYears) || durationYears < 1 || durationYears > 10) {
    throw new Error('Duration in years must be a positive whole number (1–10).')
  }

  if (
    store.branches.some(
      (b) => b.id !== id && b.departmentId === departmentId && b.code.toUpperCase() === code
    )
  ) {
    throw new Error(`Branch code "${code}" already exists in ${dept.code}.`)
  }

  store.branches[idx] = {
    ...existing,
    departmentId,
    code,
    name,
    durationYears,
    isActive: typeof data?.isActive === 'boolean' ? data.isActive : existing.isActive,
    updatedAt: new Date().toISOString(),
  }
  saveStore(store)
  return structuredClone(store.branches[idx])
}

export function setMockBranchStatus(id, isActive) {
  assertSuperAdmin('change branch status')
  const store = loadStore()
  const idx = store.branches.findIndex((b) => b.id === id)
  if (idx === -1) throw new Error('Branch not found.')

  store.branches[idx] = {
    ...store.branches[idx],
    isActive: Boolean(isActive),
    updatedAt: new Date().toISOString(),
  }
  saveStore(store)
  return structuredClone(store.branches[idx])
}

function getDepartmentScopeContext(store) {
  const activeRole = getMockAdminPreviewRole()
  const identity = store.identities[activeRole] || store.identities.SUPER_ADMIN
  const ownDept =
    activeRole === 'DEPARTMENT_ADMIN'
      ? store.departments.find((d) => d.code === identity.departmentCode) || null
      : null
  return { activeRole, identity, ownDept }
}

function assertDepartmentAccess(store, departmentId, actionLabel) {
  const { activeRole, identity, ownDept } = getDepartmentScopeContext(store)
  if (activeRole === 'DEPARTMENT_ADMIN' && (!ownDept || ownDept.id !== departmentId)) {
    throw new Error(
      `Access restricted: Department Admin (${identity.departmentCode}) cannot ${actionLabel} for another department.`
    )
  }
}

export function getMockAcademicSessions() {
  const store = loadStore()
  return structuredClone(
    store.academicSessions.map((sess) => ({
      ...sess,
      linkedClassesCount: store.classes.filter((c) => c.sessionId === sess.id).length,
    }))
  )
}

export function createMockAcademicSession(data) {
  assertSuperAdmin('create academic sessions')
  const store = loadStore()
  const name = String(data?.name || '').trim()
  const startYear = Number(data?.startYear)
  const endYear = Number(data?.endYear)
  const term = String(data?.term || '')
    .trim()
    .toUpperCase()
  const startDate = String(data?.startDate || '').trim()
  const endDate = String(data?.endDate || '').trim()

  if (!name) throw new Error('Session name is required.')
  if (!Number.isInteger(startYear) || startYear < 2000 || startYear > 2100) {
    throw new Error('Start year must be a valid 4-digit year.')
  }
  if (!Number.isInteger(endYear) || endYear <= startYear) {
    throw new Error('End year must be greater than start year.')
  }
  if (!['ODD', 'EVEN', 'FULL_YEAR'].includes(term)) {
    throw new Error('Term must be ODD, EVEN, or FULL_YEAR.')
  }
  if (!startDate || !endDate || new Date(endDate) <= new Date(startDate)) {
    throw new Error('End date must be after start date.')
  }
  if (
    store.academicSessions.some(
      (s) => s.name.toLowerCase() === name.toLowerCase() && s.term === term
    )
  ) {
    throw new Error(`Academic session "${name} (${term})" already exists.`)
  }

  const now = new Date().toISOString()
  const newSession = {
    id: `sess-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${term.toLowerCase()}-${Date.now().toString(36)}`,
    name,
    startYear,
    endYear,
    term,
    startDate,
    endDate,
    isActive: data?.isActive !== false,
    createdAt: now,
    updatedAt: now,
  }
  store.academicSessions.unshift(newSession)
  saveStore(store)
  return structuredClone({ ...newSession, linkedClassesCount: 0 })
}

export function updateMockAcademicSession(id, data) {
  assertSuperAdmin('edit academic sessions')
  const store = loadStore()
  const idx = store.academicSessions.findIndex((s) => s.id === id)
  if (idx === -1) throw new Error('Academic session not found.')

  const existing = store.academicSessions[idx]
  const name = String(data?.name ?? existing.name).trim()
  const startYear = Number(data?.startYear ?? existing.startYear)
  const endYear = Number(data?.endYear ?? existing.endYear)
  const term = String(data?.term ?? existing.term)
    .trim()
    .toUpperCase()
  const startDate = String(data?.startDate ?? existing.startDate).trim()
  const endDate = String(data?.endDate ?? existing.endDate).trim()

  if (!name) throw new Error('Session name is required.')
  if (!Number.isInteger(startYear) || startYear < 2000 || startYear > 2100) {
    throw new Error('Start year must be a valid 4-digit year.')
  }
  if (!Number.isInteger(endYear) || endYear <= startYear) {
    throw new Error('End year must be greater than start year.')
  }
  if (!['ODD', 'EVEN', 'FULL_YEAR'].includes(term)) {
    throw new Error('Term must be ODD, EVEN, or FULL_YEAR.')
  }
  if (!startDate || !endDate || new Date(endDate) <= new Date(startDate)) {
    throw new Error('End date must be after start date.')
  }
  if (
    store.academicSessions.some(
      (s) => s.id !== id && s.name.toLowerCase() === name.toLowerCase() && s.term === term
    )
  ) {
    throw new Error(`Academic session "${name} (${term})" already exists.`)
  }

  store.academicSessions[idx] = {
    ...existing,
    name,
    startYear,
    endYear,
    term,
    startDate,
    endDate,
    isActive: typeof data?.isActive === 'boolean' ? data.isActive : existing.isActive,
    updatedAt: new Date().toISOString(),
  }
  saveStore(store)
  return structuredClone({
    ...store.academicSessions[idx],
    linkedClassesCount: store.classes.filter((c) => c.sessionId === id).length,
  })
}

export function setMockAcademicSessionStatus(id, isActive) {
  assertSuperAdmin('change academic session status')
  const store = loadStore()
  const idx = store.academicSessions.findIndex((s) => s.id === id)
  if (idx === -1) throw new Error('Academic session not found.')

  store.academicSessions[idx] = {
    ...store.academicSessions[idx],
    isActive: Boolean(isActive),
    updatedAt: new Date().toISOString(),
  }
  saveStore(store)
  return structuredClone({
    ...store.academicSessions[idx],
    linkedClassesCount: store.classes.filter((c) => c.sessionId === id).length,
  })
}

export function getMockClasses(filters = {}) {
  const store = loadStore()
  const { activeRole, ownDept } = getDepartmentScopeContext(store)

  if (
    activeRole === 'DEPARTMENT_ADMIN' &&
    filters.departmentId &&
    filters.departmentId !== ownDept?.id
  ) {
    throw new Error(
      'Access restricted: Department Admin can only view their own department classes.'
    )
  }

  const list = store.classes.filter((cls) => {
    if (activeRole === 'DEPARTMENT_ADMIN' && (!ownDept || cls.departmentId !== ownDept.id)) {
      return false
    }
    if (filters.sessionId && cls.sessionId !== filters.sessionId) return false
    if (filters.departmentId && cls.departmentId !== filters.departmentId) return false
    if (filters.branchId && cls.branchId !== filters.branchId) return false
    if (filters.academicYear && Number(cls.academicYear) !== Number(filters.academicYear)) {
      return false
    }
    if (filters.semester && Number(cls.semester) !== Number(filters.semester)) return false
    if (filters.status === 'active' && !cls.isActive) return false
    if (filters.status === 'inactive' && cls.isActive) return false
    return true
  })

  return structuredClone(
    list.map((cls) => ({
      ...cls,
      groupCount: store.groups.filter((g) => g.classId === cls.id).length,
    }))
  )
}

export function getMockClassById(id) {
  const store = loadStore()
  const cls = store.classes.find((c) => c.id === id)
  if (!cls) return null
  assertDepartmentAccess(store, cls.departmentId, 'view class details')
  return structuredClone({
    ...cls,
    groupCount: store.groups.filter((g) => g.classId === cls.id).length,
  })
}

export function createMockClass(data) {
  const store = loadStore()
  const sessionId = String(data?.sessionId || '').trim()
  const departmentId = String(data?.departmentId || '').trim()
  const branchId = String(data?.branchId || '').trim()
  const academicYear = Number(data?.academicYear)
  const semester = Number(data?.semester)
  const sectionCode = String(data?.sectionCode || '')
    .trim()
    .toUpperCase()
  const displayName = String(data?.displayName || '').trim() || sectionCode
  const room = String(data?.room || '').trim()

  assertDepartmentAccess(store, departmentId, 'create classes')

  const session = store.academicSessions.find((s) => s.id === sessionId)
  if (!session) throw new Error('Please select a valid academic session.')
  if (!session.isActive) {
    throw new Error('New classes can only be created under an active academic session.')
  }

  const dept = store.departments.find((d) => d.id === departmentId)
  if (!dept) throw new Error('Please select a valid department.')

  const branch = store.branches.find((b) => b.id === branchId)
  if (!branch || branch.departmentId !== departmentId) {
    throw new Error('Selected branch does not belong to the chosen department.')
  }

  const maxYears = branch.durationYears || 4
  const maxSemesters = maxYears * 2
  if (!Number.isInteger(academicYear) || academicYear < 1 || academicYear > maxYears) {
    throw new Error(`Academic year must be between 1 and ${maxYears} for ${branch.code}.`)
  }
  if (!Number.isInteger(semester) || semester < 1 || semester > maxSemesters) {
    throw new Error(`Semester must be between 1 and ${maxSemesters} for ${branch.code}.`)
  }
  if (!sectionCode) throw new Error('Section code is required.')

  const duplicate = store.classes.some(
    (c) =>
      c.sessionId === sessionId &&
      c.branchId === branchId &&
      Number(c.academicYear) === academicYear &&
      Number(c.semester) === semester &&
      c.sectionCode.toUpperCase() === sectionCode
  )
  if (duplicate) {
    throw new Error(
      `Class "${sectionCode}" already exists for Year ${academicYear}, Sem ${semester} in ${branch.code} (${session.name} ${session.term}).`
    )
  }

  const now = new Date().toISOString()
  const newClass = {
    id: `class-${sectionCode.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
    sessionId,
    departmentId,
    branchId,
    academicYear,
    semester,
    sectionCode,
    displayName,
    coordinatorFacultyId: null,
    room,
    isActive: data?.isActive !== false,
    createdAt: now,
    updatedAt: now,
  }

  store.classes.unshift(newClass)
  saveStore(store)
  return structuredClone({ ...newClass, groupCount: 0 })
}

export function updateMockClass(id, data) {
  const store = loadStore()
  const idx = store.classes.findIndex((c) => c.id === id)
  if (idx === -1) throw new Error('Class not found.')

  const existing = store.classes[idx]
  assertDepartmentAccess(store, existing.departmentId, 'edit classes')

  const sessionId = String(data?.sessionId ?? existing.sessionId).trim()
  const departmentId = String(data?.departmentId ?? existing.departmentId).trim()
  const branchId = String(data?.branchId ?? existing.branchId).trim()
  assertDepartmentAccess(store, departmentId, 'assign classes')

  const hasLinkedGroups = store.groups.some((g) => g.classId === id)
  if (
    hasLinkedGroups &&
    (sessionId !== existing.sessionId ||
      departmentId !== existing.departmentId ||
      branchId !== existing.branchId)
  ) {
    throw new Error(
      'Cannot change session, department, or branch after groups are linked to this class.'
    )
  }

  const session = store.academicSessions.find((s) => s.id === sessionId)
  if (!session) throw new Error('Please select a valid academic session.')

  const branch = store.branches.find((b) => b.id === branchId)
  if (!branch || branch.departmentId !== departmentId) {
    throw new Error('Selected branch does not belong to the chosen department.')
  }

  const academicYear = Number(data?.academicYear ?? existing.academicYear)
  const semester = Number(data?.semester ?? existing.semester)
  const sectionCode = String(data?.sectionCode ?? existing.sectionCode)
    .trim()
    .toUpperCase()
  const displayName = String(data?.displayName ?? existing.displayName).trim() || sectionCode
  const room = String(data?.room ?? existing.room ?? '').trim()

  const maxYears = branch.durationYears || 4
  const maxSemesters = maxYears * 2
  if (!Number.isInteger(academicYear) || academicYear < 1 || academicYear > maxYears) {
    throw new Error(`Academic year must be between 1 and ${maxYears} for ${branch.code}.`)
  }
  if (!Number.isInteger(semester) || semester < 1 || semester > maxSemesters) {
    throw new Error(`Semester must be between 1 and ${maxSemesters} for ${branch.code}.`)
  }
  if (!sectionCode) throw new Error('Section code is required.')

  const duplicate = store.classes.some(
    (c) =>
      c.id !== id &&
      c.sessionId === sessionId &&
      c.branchId === branchId &&
      Number(c.academicYear) === academicYear &&
      Number(c.semester) === semester &&
      c.sectionCode.toUpperCase() === sectionCode
  )
  if (duplicate) {
    throw new Error(`Class "${sectionCode}" already exists for this session/branch/year/semester.`)
  }

  store.classes[idx] = {
    ...existing,
    sessionId,
    departmentId,
    branchId,
    academicYear,
    semester,
    sectionCode,
    displayName,
    room,
    isActive: typeof data?.isActive === 'boolean' ? data.isActive : existing.isActive,
    updatedAt: new Date().toISOString(),
  }
  saveStore(store)
  return structuredClone({
    ...store.classes[idx],
    groupCount: store.groups.filter((g) => g.classId === id).length,
  })
}

export function setMockClassStatus(id, isActive) {
  const store = loadStore()
  const idx = store.classes.findIndex((c) => c.id === id)
  if (idx === -1) throw new Error('Class not found.')

  assertDepartmentAccess(store, store.classes[idx].departmentId, 'change class status')
  store.classes[idx] = {
    ...store.classes[idx],
    isActive: Boolean(isActive),
    updatedAt: new Date().toISOString(),
  }
  saveStore(store)
  return structuredClone({
    ...store.classes[idx],
    groupCount: store.groups.filter((g) => g.classId === id).length,
  })
}

export function getMockGroups(classId) {
  const store = loadStore()
  const { activeRole, ownDept } = getDepartmentScopeContext(store)

  if (classId) {
    const cls = store.classes.find((c) => c.id === classId)
    if (!cls) return []
    if (activeRole === 'DEPARTMENT_ADMIN' && (!ownDept || cls.departmentId !== ownDept.id)) {
      throw new Error('Access restricted: cannot view groups of another department.')
    }
    return structuredClone(store.groups.filter((g) => g.classId === classId))
  }

  const allowedClassIds = new Set(
    store.classes
      .filter(
        (c) => activeRole !== 'DEPARTMENT_ADMIN' || (ownDept && c.departmentId === ownDept.id)
      )
      .map((c) => c.id)
  )
  return structuredClone(store.groups.filter((g) => allowedClassIds.has(g.classId)))
}

export function createMockGroup(data) {
  const store = loadStore()
  const classId = String(data?.classId || '').trim()
  const name = String(data?.name || '')
    .trim()
    .toUpperCase()

  const cls = store.classes.find((c) => c.id === classId)
  if (!cls) throw new Error('Please select a valid class.')
  assertDepartmentAccess(store, cls.departmentId, 'create groups')

  if (!name) throw new Error('Group name is required.')
  if (store.groups.some((g) => g.classId === classId && g.name.toUpperCase() === name)) {
    throw new Error(`Group "${name}" already exists in ${cls.sectionCode}.`)
  }

  const now = new Date().toISOString()
  const newGroup = {
    id: `grp-${cls.sectionCode.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${name.toLowerCase()}-${Date.now().toString(36)}`,
    classId,
    name,
    isActive: data?.isActive !== false,
    createdAt: now,
    updatedAt: now,
  }
  store.groups.push(newGroup)
  saveStore(store)
  return structuredClone(newGroup)
}

export function updateMockGroup(id, data) {
  const store = loadStore()
  const idx = store.groups.findIndex((g) => g.id === id)
  if (idx === -1) throw new Error('Group not found.')

  const existing = store.groups[idx]
  const cls = store.classes.find((c) => c.id === existing.classId)
  if (!cls) throw new Error('Parent class not found.')
  assertDepartmentAccess(store, cls.departmentId, 'edit groups')

  const name = String(data?.name ?? existing.name)
    .trim()
    .toUpperCase()
  if (!name) throw new Error('Group name is required.')
  if (
    store.groups.some(
      (g) => g.id !== id && g.classId === existing.classId && g.name.toUpperCase() === name
    )
  ) {
    throw new Error(`Group "${name}" already exists in ${cls.sectionCode}.`)
  }

  store.groups[idx] = {
    ...existing,
    name,
    isActive: typeof data?.isActive === 'boolean' ? data.isActive : existing.isActive,
    updatedAt: new Date().toISOString(),
  }
  saveStore(store)
  return structuredClone(store.groups[idx])
}

export function setMockGroupStatus(id, isActive) {
  const store = loadStore()
  const idx = store.groups.findIndex((g) => g.id === id)
  if (idx === -1) throw new Error('Group not found.')

  const cls = store.classes.find((c) => c.id === store.groups[idx].classId)
  if (!cls) throw new Error('Parent class not found.')
  assertDepartmentAccess(store, cls.departmentId, 'change group status')

  store.groups[idx] = {
    ...store.groups[idx],
    isActive: Boolean(isActive),
    updatedAt: new Date().toISOString(),
  }
  saveStore(store)
  return structuredClone(store.groups[idx])
}

const VALID_SUBJECT_TYPES = ['THEORY', 'LAB', 'ELECTIVE', 'WORKSHOP']

function validateAndBuildSubjectPayload(store, data, existingSubject = null) {
  const code = String(data?.code ?? existingSubject?.code ?? '')
    .trim()
    .toUpperCase()
  const name = String(data?.name ?? existingSubject?.name ?? '').trim()
  const description = String(data?.description ?? existingSubject?.description ?? '').trim()
  const subjectType = String(data?.subjectType ?? existingSubject?.subjectType ?? '')
    .trim()
    .toUpperCase()
  const departmentId = String(data?.departmentId ?? existingSubject?.departmentId ?? '').trim()
  const branchId = String(data?.branchId ?? existingSubject?.branchId ?? '').trim()
  const semester = Number(data?.semester ?? existingSubject?.semester)
  const credits = Number(data?.credits ?? existingSubject?.credits)
  const maxMarks = Number(data?.maxMarks ?? existingSubject?.maxMarks)

  if (!code) throw new Error('Subject code is required.')
  if (!name) throw new Error('Subject name is required.')
  if (!VALID_SUBJECT_TYPES.includes(subjectType)) {
    throw new Error('Subject type must be THEORY, LAB, ELECTIVE, or WORKSHOP.')
  }

  assertDepartmentAccess(store, departmentId, existingSubject ? 'edit subjects' : 'create subjects')
  if (existingSubject && departmentId !== existingSubject.departmentId) {
    const { activeRole } = getDepartmentScopeContext(store)
    if (activeRole === 'DEPARTMENT_ADMIN') {
      throw new Error('Department Admin cannot change a subject department.')
    }
  }

  const dept = store.departments.find((d) => d.id === departmentId)
  if (!dept) throw new Error('Please select a valid department.')
  if (!existingSubject && !dept.isActive) {
    throw new Error('Selected department is inactive.')
  }

  const branch = store.branches.find((b) => b.id === branchId)
  if (!branch || branch.departmentId !== departmentId) {
    throw new Error('Selected branch does not belong to the chosen department.')
  }
  if (!existingSubject && !branch.isActive) {
    throw new Error('Selected branch is inactive.')
  }

  const maxSemesters = (branch.durationYears || 4) * 2
  if (!Number.isInteger(semester) || semester < 1 || semester > maxSemesters) {
    throw new Error(`Semester must be between 1 and ${maxSemesters} for ${branch.code}.`)
  }
  if (!Number.isFinite(credits) || credits <= 0) {
    throw new Error('Credits must be a positive number.')
  }
  if (!Number.isFinite(maxMarks) || maxMarks <= 0) {
    throw new Error('Maximum marks must be a positive number.')
  }

  const duplicateCode = store.subjects.some(
    (s) =>
      s.id !== existingSubject?.id &&
      s.departmentId === departmentId &&
      s.code.toUpperCase() === code
  )
  if (duplicateCode) {
    throw new Error(`Subject code "${code}" already exists in ${dept.code}.`)
  }

  let offeredClassIds
  if (data?.offeredClassIds === undefined && existingSubject) {
    offeredClassIds = [...(existingSubject.offeredClassIds || [])]
  } else {
    const rawOffered = Array.isArray(data?.offeredClassIds) ? data.offeredClassIds : []
    const seen = new Set()
    offeredClassIds = []
    rawOffered.forEach((cid) => {
      const id = String(cid || '').trim()
      if (!id) return
      if (seen.has(id)) {
        throw new Error('Duplicate class offerings are not allowed.')
      }
      seen.add(id)
      const cls = store.classes.find((c) => c.id === id)
      if (!cls) {
        throw new Error('Selected class offering does not exist.')
      }
      if (!cls.isActive) {
        throw new Error(`Cannot offer subject to inactive class "${cls.sectionCode}".`)
      }
      if (
        cls.departmentId !== departmentId ||
        cls.branchId !== branchId ||
        Number(cls.semester) !== semester
      ) {
        throw new Error(
          `Class "${cls.sectionCode}" does not match the subject's department, branch, and semester.`
        )
      }
      offeredClassIds.push(id)
    })
  }

  return {
    code,
    name,
    description,
    subjectType,
    departmentId,
    branchId,
    semester,
    credits,
    maxMarks,
    offeredClassIds,
    isActive:
      typeof data?.isActive === 'boolean' ? data.isActive : (existingSubject?.isActive ?? true),
  }
}

export function getMockSubjects(filters = {}) {
  const store = loadStore()
  const { activeRole, ownDept } = getDepartmentScopeContext(store)

  if (
    activeRole === 'DEPARTMENT_ADMIN' &&
    filters.departmentId &&
    filters.departmentId !== ownDept?.id
  ) {
    throw new Error('Access restricted: Department Admin can only view own department subjects.')
  }

  const list = store.subjects.filter((subj) => {
    if (activeRole === 'DEPARTMENT_ADMIN' && (!ownDept || subj.departmentId !== ownDept.id)) {
      return false
    }
    if (filters.departmentId && subj.departmentId !== filters.departmentId) return false
    if (filters.branchId && subj.branchId !== filters.branchId) return false
    if (filters.semester && Number(subj.semester) !== Number(filters.semester)) return false
    if (filters.subjectType && subj.subjectType !== filters.subjectType) return false
    if (filters.status === 'active' && !subj.isActive) return false
    if (filters.status === 'inactive' && subj.isActive) return false
    return true
  })

  return structuredClone(list)
}

export function getMockSubjectById(id) {
  const store = loadStore()
  const subj = store.subjects.find((s) => s.id === id)
  if (!subj) return null
  assertDepartmentAccess(store, subj.departmentId, 'view subject details')
  return structuredClone(subj)
}

export function createMockSubject(data) {
  const store = loadStore()
  const validated = validateAndBuildSubjectPayload(store, data, null)
  const now = new Date().toISOString()
  const newSubject = {
    id: `sub-${validated.code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
    ...validated,
    createdAt: now,
    updatedAt: now,
  }
  store.subjects.unshift(newSubject)
  saveStore(store)
  return structuredClone(newSubject)
}

export function updateMockSubject(id, data) {
  const store = loadStore()
  const idx = store.subjects.findIndex((s) => s.id === id)
  if (idx === -1) throw new Error('Subject not found.')

  const existing = store.subjects[idx]
  assertDepartmentAccess(store, existing.departmentId, 'edit subjects')
  const validated = validateAndBuildSubjectPayload(store, data, existing)

  store.subjects[idx] = {
    ...existing,
    ...validated,
    updatedAt: new Date().toISOString(),
  }
  saveStore(store)
  return structuredClone(store.subjects[idx])
}

export function setMockSubjectStatus(id, isActive) {
  const store = loadStore()
  const idx = store.subjects.findIndex((s) => s.id === id)
  if (idx === -1) throw new Error('Subject not found.')

  assertDepartmentAccess(store, store.subjects[idx].departmentId, 'change subject status')
  store.subjects[idx] = {
    ...store.subjects[idx],
    isActive: Boolean(isActive),
    updatedAt: new Date().toISOString(),
  }
  saveStore(store)
  return structuredClone(store.subjects[idx])
}

// --- MODULE D: FACULTY MANAGEMENT ---

const VALID_EMPLOYMENT_TYPES = ['FULL_TIME', 'VISITING', 'ADJUNCT', 'CONTRACT']
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isValidIndianOrIntlPhone(phone) {
  const raw = String(phone || '').trim()
  if (!raw) return true
  const digits = raw.replace(/\D/g, '')
  return digits.length >= 10 && digits.length <= 15
}

function validateAndBuildFacultyPayload(store, data, existing = null) {
  const employeeCode = String(data?.employeeCode ?? existing?.employeeCode ?? '')
    .trim()
    .toUpperCase()
  const fullName = String(data?.fullName ?? existing?.fullName ?? '').trim()
  const email = String(data?.email ?? existing?.email ?? '')
    .trim()
    .toLowerCase()
  const phone = String(data?.phone ?? existing?.phone ?? '').trim()
  const designation = String(data?.designation ?? existing?.designation ?? '').trim()
  const departmentId = String(data?.departmentId ?? existing?.departmentId ?? '').trim()
  const qualification = String(data?.qualification ?? existing?.qualification ?? '').trim()
  const officeRoom = String(data?.officeRoom ?? existing?.officeRoom ?? '').trim()
  const joiningDate = String(data?.joiningDate ?? existing?.joiningDate ?? '').trim()
  const employmentType = String(data?.employmentType ?? existing?.employmentType ?? 'FULL_TIME')
    .trim()
    .toUpperCase()

  if (!employeeCode) throw new Error('Employee code is required.')
  if (!fullName) throw new Error('Full name is required.')
  if (!email || !EMAIL_REGEX.test(email)) throw new Error('Please enter a valid email address.')
  if (!isValidIndianOrIntlPhone(phone)) {
    throw new Error('Please enter a valid 10–15 digit phone number.')
  }
  if (!designation) throw new Error('Designation is required.')
  if (!VALID_EMPLOYMENT_TYPES.includes(employmentType)) {
    throw new Error('Employment type must be FULL_TIME, VISITING, ADJUNCT, or CONTRACT.')
  }
  if (!joiningDate || Number.isNaN(new Date(joiningDate).getTime())) {
    throw new Error('Please enter a valid joining date.')
  }

  assertDepartmentAccess(store, departmentId, existing ? 'edit faculty' : 'register faculty')
  if (existing && departmentId !== existing.departmentId) {
    const { activeRole } = getDepartmentScopeContext(store)
    if (activeRole === 'DEPARTMENT_ADMIN') {
      throw new Error('Department Admin cannot transfer faculty to another department.')
    }
  }

  const dept = store.departments.find((d) => d.id === departmentId)
  if (!dept) throw new Error('Please select a valid department.')

  if (
    store.faculty.some(
      (f) => f.id !== existing?.id && f.employeeCode.toUpperCase() === employeeCode
    )
  ) {
    throw new Error(`Employee code "${employeeCode}" already exists.`)
  }
  if (store.faculty.some((f) => f.id !== existing?.id && f.email.toLowerCase() === email)) {
    throw new Error(`Email "${email}" is already assigned to another faculty member.`)
  }

  return {
    employeeCode,
    fullName,
    email,
    phone,
    designation,
    departmentId,
    qualification,
    officeRoom,
    joiningDate,
    employmentType,
    isActive: typeof data?.isActive === 'boolean' ? data.isActive : (existing?.isActive ?? true),
  }
}

export function getMockFaculty(filters = {}) {
  const store = loadStore()
  const { activeRole, ownDept } = getDepartmentScopeContext(store)

  if (
    activeRole === 'DEPARTMENT_ADMIN' &&
    filters.departmentId &&
    filters.departmentId !== ownDept?.id
  ) {
    throw new Error('Access restricted: Department Admin can only view own department faculty.')
  }

  const list = store.faculty.filter((fac) => {
    if (activeRole === 'DEPARTMENT_ADMIN' && (!ownDept || fac.departmentId !== ownDept.id)) {
      return false
    }
    if (filters.departmentId && fac.departmentId !== filters.departmentId) return false
    if (filters.designation && fac.designation !== filters.designation) return false
    if (filters.status === 'active' && !fac.isActive) return false
    if (filters.status === 'inactive' && fac.isActive) return false
    return true
  })

  return structuredClone(
    list.map((fac) => ({
      ...fac,
      activeAllocationCount: store.facultyAllocations.filter(
        (a) => a.facultyId === fac.id && a.isActive
      ).length,
    }))
  )
}

export function getMockFacultyById(id) {
  const store = loadStore()
  const fac = store.faculty.find((f) => f.id === id)
  if (!fac) return null
  assertDepartmentAccess(store, fac.departmentId, 'view faculty details')
  return structuredClone({
    ...fac,
    activeAllocationCount: store.facultyAllocations.filter(
      (a) => a.facultyId === fac.id && a.isActive
    ).length,
  })
}

export function createMockFaculty(data) {
  const store = loadStore()
  const validated = validateAndBuildFacultyPayload(store, data, null)
  const now = new Date().toISOString()
  const newFaculty = {
    id: `fac-${validated.employeeCode.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
    ...validated,
    createdAt: now,
    updatedAt: now,
  }
  store.faculty.unshift(newFaculty)
  appendAuditLog(store, {
    departmentId: newFaculty.departmentId,
    action: 'CREATE',
    entityType: 'FACULTY',
    entityId: newFaculty.id,
    entityLabel: `${newFaculty.employeeCode} — ${newFaculty.fullName}`,
    description: `Registered faculty member ${newFaculty.fullName}.`,
    previousValue: null,
    newValue: { employeeCode: newFaculty.employeeCode, departmentId: newFaculty.departmentId },
  })
  saveStore(store)
  return structuredClone({ ...newFaculty, activeAllocationCount: 0 })
}

export function updateMockFaculty(id, data) {
  const store = loadStore()
  const idx = store.faculty.findIndex((f) => f.id === id)
  if (idx === -1) throw new Error('Faculty member not found.')

  const existing = store.faculty[idx]
  assertDepartmentAccess(store, existing.departmentId, 'edit faculty')
  const validated = validateAndBuildFacultyPayload(store, data, existing)

  store.faculty[idx] = {
    ...existing,
    ...validated,
    updatedAt: new Date().toISOString(),
  }
  appendAuditLog(store, {
    departmentId: validated.departmentId,
    action: 'UPDATE',
    entityType: 'FACULTY',
    entityId: id,
    entityLabel: `${validated.employeeCode} — ${validated.fullName}`,
    description: `Updated faculty profile for ${validated.fullName}.`,
    previousValue: { designation: existing.designation, departmentId: existing.departmentId },
    newValue: { designation: validated.designation, departmentId: validated.departmentId },
  })
  saveStore(store)
  return structuredClone({
    ...store.faculty[idx],
    activeAllocationCount: store.facultyAllocations.filter((a) => a.facultyId === id && a.isActive)
      .length,
  })
}

export function setMockFacultyStatus(id, isActive) {
  const store = loadStore()
  const idx = store.faculty.findIndex((f) => f.id === id)
  if (idx === -1) throw new Error('Faculty member not found.')

  assertDepartmentAccess(store, store.faculty[idx].departmentId, 'change faculty status')
  const prevFac = store.faculty[idx]
  store.faculty[idx] = {
    ...prevFac,
    isActive: Boolean(isActive),
    updatedAt: new Date().toISOString(),
  }
  appendAuditLog(store, {
    departmentId: prevFac.departmentId,
    action: isActive ? 'ACTIVATE' : 'DEACTIVATE',
    entityType: 'FACULTY',
    entityId: id,
    entityLabel: `${prevFac.employeeCode} — ${prevFac.fullName}`,
    description: `${isActive ? 'Activated' : 'Deactivated'} faculty ${prevFac.fullName}.`,
    previousValue: { isActive: prevFac.isActive },
    newValue: { isActive: Boolean(isActive) },
  })
  saveStore(store)
  return structuredClone({
    ...store.faculty[idx],
    activeAllocationCount: store.facultyAllocations.filter((a) => a.facultyId === id && a.isActive)
      .length,
  })
}

// --- MODULE E: STUDENT MANAGEMENT & TRANSFERS ---

function validateStudentPlacement(store, data, existing = null) {
  const rollNumber = String(data?.rollNumber ?? existing?.rollNumber ?? '')
    .trim()
    .toUpperCase()
  const admissionNo = String(data?.admissionNo ?? existing?.admissionNo ?? '')
    .trim()
    .toUpperCase()
  const fullName = String(data?.fullName ?? existing?.fullName ?? '').trim()
  const email = String(data?.email ?? existing?.email ?? '')
    .trim()
    .toLowerCase()
  const phone = String(data?.phone ?? existing?.phone ?? '').trim()
  const departmentId = String(data?.departmentId ?? existing?.departmentId ?? '').trim()
  const branchId = String(data?.branchId ?? existing?.branchId ?? '').trim()
  const sessionId = String(data?.sessionId ?? existing?.sessionId ?? '').trim()
  const academicYear = Number(data?.academicYear ?? existing?.academicYear)
  const semester = Number(data?.semester ?? existing?.semester)
  const classId = String(data?.classId ?? existing?.classId ?? '').trim()
  const groupName = String(data?.groupName ?? existing?.groupName ?? '')
    .trim()
    .toUpperCase()

  if (!rollNumber) throw new Error('Roll number is required.')
  if (!admissionNo) throw new Error('Admission number is required.')
  if (!fullName) throw new Error('Student full name is required.')
  if (!email || !EMAIL_REGEX.test(email)) throw new Error('Please enter a valid email address.')
  if (!isValidIndianOrIntlPhone(phone)) {
    throw new Error('Please enter a valid 10–15 digit phone number.')
  }

  assertDepartmentAccess(store, departmentId, existing ? 'edit students' : 'register students')
  if (existing && departmentId !== existing.departmentId) {
    const { activeRole } = getDepartmentScopeContext(store)
    if (activeRole === 'DEPARTMENT_ADMIN') {
      throw new Error('Department Admin cannot move a student to another department.')
    }
  }

  if (store.students.some((s) => s.id !== existing?.id && s.rollNumber === rollNumber)) {
    throw new Error(`Roll number "${rollNumber}" already exists.`)
  }
  if (store.students.some((s) => s.id !== existing?.id && s.admissionNo === admissionNo)) {
    throw new Error(`Admission number "${admissionNo}" already exists.`)
  }

  const dept = store.departments.find((d) => d.id === departmentId)
  if (!dept) throw new Error('Please select a valid department.')

  const branch = store.branches.find((b) => b.id === branchId)
  if (!branch || branch.departmentId !== departmentId) {
    throw new Error('Selected branch does not belong to the chosen department.')
  }

  const session = store.academicSessions.find((s) => s.id === sessionId)
  if (!session) throw new Error('Please select a valid academic session.')

  const cls = store.classes.find((c) => c.id === classId)
  if (!cls) throw new Error('Please select a valid class.')
  if (!existing && !cls.isActive) {
    throw new Error(`Cannot enroll student into inactive class "${cls.sectionCode}".`)
  }
  if (
    cls.departmentId !== departmentId ||
    cls.branchId !== branchId ||
    cls.sessionId !== sessionId ||
    Number(cls.academicYear) !== academicYear ||
    Number(cls.semester) !== semester
  ) {
    throw new Error(
      `Class "${cls.sectionCode}" does not match the selected session, department, branch, year, and semester.`
    )
  }

  const classGroups = store.groups.filter((g) => g.classId === classId)
  let resolvedGroupId = null
  if (groupName) {
    const matchedGroup = classGroups.find((g) => g.name.toUpperCase() === groupName)
    if (!matchedGroup) {
      throw new Error(`Group "${groupName}" does not belong to class "${cls.sectionCode}".`)
    }
    if (!existing && !matchedGroup.isActive) {
      throw new Error(`Group "${groupName}" is inactive and cannot receive new enrollments.`)
    }
    resolvedGroupId = matchedGroup.id
  }

  const rawSubjectIds =
    data?.enrolledSubjectIds === undefined && existing
      ? existing.enrolledSubjectIds || []
      : Array.isArray(data?.enrolledSubjectIds)
        ? data.enrolledSubjectIds
        : []

  const enrolledSubjectIds = [
    ...new Set(rawSubjectIds.map((s) => String(s || '').trim()).filter(Boolean)),
  ]
  enrolledSubjectIds.forEach((subjId) => {
    const subj = store.subjects.find((s) => s.id === subjId)
    if (!subj) throw new Error('Selected enrolled subject does not exist.')
    if (!existing && !subj.isActive) {
      throw new Error(`Subject "${subj.code}" is inactive and cannot receive new enrollments.`)
    }
    if (
      !subj.offeredClassIds?.includes(classId) ||
      Number(subj.semester) !== Number(cls.semester)
    ) {
      throw new Error(`Subject "${subj.code}" is not offered to class "${cls.sectionCode}".`)
    }
  })

  return {
    payload: {
      rollNumber,
      admissionNo,
      fullName,
      email,
      phone,
      departmentId,
      branchId,
      sessionId,
      academicYear,
      semester,
      classId,
      groupName,
      enrolledSubjectIds,
      isActive: typeof data?.isActive === 'boolean' ? data.isActive : (existing?.isActive ?? true),
    },
    resolvedGroupId,
  }
}

export function getMockStudents(filters = {}) {
  const store = loadStore()
  const { activeRole, ownDept } = getDepartmentScopeContext(store)

  if (
    activeRole === 'DEPARTMENT_ADMIN' &&
    filters.departmentId &&
    filters.departmentId !== ownDept?.id
  ) {
    throw new Error('Access restricted: Department Admin can only view own department students.')
  }

  const list = store.students.filter((stu) => {
    if (activeRole === 'DEPARTMENT_ADMIN' && (!ownDept || stu.departmentId !== ownDept.id)) {
      return false
    }
    if (filters.departmentId && stu.departmentId !== filters.departmentId) return false
    if (filters.branchId && stu.branchId !== filters.branchId) return false
    if (filters.sessionId && stu.sessionId !== filters.sessionId) return false
    if (filters.academicYear && Number(stu.academicYear) !== Number(filters.academicYear)) {
      return false
    }
    if (filters.semester && Number(stu.semester) !== Number(filters.semester)) return false
    if (filters.classId && stu.classId !== filters.classId) return false
    if (filters.status === 'active' && !stu.isActive) return false
    if (filters.status === 'inactive' && stu.isActive) return false
    return true
  })

  return structuredClone(list)
}

export function getMockStudentById(id) {
  const store = loadStore()
  const stu = store.students.find((s) => s.id === id)
  if (!stu) return null
  assertDepartmentAccess(store, stu.departmentId, 'view student details')
  return structuredClone(stu)
}

export function getMockStudentEnrollments(studentId) {
  const store = loadStore()
  const { activeRole, ownDept } = getDepartmentScopeContext(store)

  if (studentId) {
    const stu = store.students.find((s) => s.id === studentId)
    if (!stu) return []
    assertDepartmentAccess(store, stu.departmentId, 'view student enrollment history')
    return structuredClone(
      store.studentEnrollments
        .filter((e) => e.studentId === studentId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    )
  }

  const allowedStudentIds = new Set(
    store.students
      .filter(
        (s) => activeRole !== 'DEPARTMENT_ADMIN' || (ownDept && s.departmentId === ownDept.id)
      )
      .map((s) => s.id)
  )
  return structuredClone(store.studentEnrollments.filter((e) => allowedStudentIds.has(e.studentId)))
}

export function createMockStudent(data) {
  const store = loadStore()
  const { payload, resolvedGroupId } = validateStudentPlacement(store, data, null)
  const now = new Date().toISOString()
  const studentId = `stu-${payload.rollNumber.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`

  const newStudent = {
    id: studentId,
    ...payload,
    createdAt: now,
    updatedAt: now,
  }
  const initialEnrollment = {
    id: `enr-${studentId}-${Date.now().toString(36)}`,
    studentId,
    sessionId: payload.sessionId,
    departmentId: payload.departmentId,
    branchId: payload.branchId,
    academicYear: payload.academicYear,
    semester: payload.semester,
    classId: payload.classId,
    groupId: resolvedGroupId,
    startDate: now.slice(0, 10),
    endDate: null,
    status: 'ACTIVE',
    transferReason: 'Initial Registration',
    createdAt: now,
  }

  store.students.unshift(newStudent)
  store.studentEnrollments.unshift(initialEnrollment)
  appendAuditLog(store, {
    departmentId: newStudent.departmentId,
    action: 'CREATE',
    entityType: 'STUDENT',
    entityId: newStudent.id,
    entityLabel: `${newStudent.rollNumber} — ${newStudent.fullName}`,
    description: `Registered student ${newStudent.fullName}.`,
    previousValue: null,
    newValue: { rollNumber: newStudent.rollNumber, classId: newStudent.classId },
  })
  saveStore(store)
  return structuredClone(newStudent)
}

export function updateMockStudent(id, data) {
  const store = loadStore()
  const idx = store.students.findIndex((s) => s.id === id)
  if (idx === -1) throw new Error('Student not found.')

  const existing = store.students[idx]
  assertDepartmentAccess(store, existing.departmentId, 'edit students')
  const { payload } = validateStudentPlacement(store, data, existing)

  store.students[idx] = {
    ...existing,
    ...payload,
    updatedAt: new Date().toISOString(),
  }
  appendAuditLog(store, {
    departmentId: payload.departmentId,
    action: 'UPDATE',
    entityType: 'STUDENT',
    entityId: id,
    entityLabel: `${payload.rollNumber} — ${payload.fullName}`,
    description: `Updated student record for ${payload.fullName}.`,
    previousValue: { classId: existing.classId, groupName: existing.groupName },
    newValue: { classId: payload.classId, groupName: payload.groupName },
  })
  saveStore(store)
  return structuredClone(store.students[idx])
}

export function setMockStudentStatus(id, isActive) {
  const store = loadStore()
  const idx = store.students.findIndex((s) => s.id === id)
  if (idx === -1) throw new Error('Student not found.')

  assertDepartmentAccess(store, store.students[idx].departmentId, 'change student status')
  const prevStu = store.students[idx]
  store.students[idx] = {
    ...prevStu,
    isActive: Boolean(isActive),
    updatedAt: new Date().toISOString(),
  }
  appendAuditLog(store, {
    departmentId: prevStu.departmentId,
    action: isActive ? 'ACTIVATE' : 'DEACTIVATE',
    entityType: 'STUDENT',
    entityId: id,
    entityLabel: `${prevStu.rollNumber} — ${prevStu.fullName}`,
    description: `${isActive ? 'Activated' : 'Deactivated'} student ${prevStu.fullName}.`,
    previousValue: { isActive: prevStu.isActive },
    newValue: { isActive: Boolean(isActive) },
  })
  saveStore(store)
  return structuredClone(store.students[idx])
}

export function transferMockStudent(id, transferData) {
  const store = loadStore()
  const idx = store.students.findIndex((s) => s.id === id)
  if (idx === -1) throw new Error('Student not found.')

  const existing = store.students[idx]
  assertDepartmentAccess(store, existing.departmentId, 'transfer students')

  const targetClassId = String(transferData?.targetClassId || '').trim()
  const targetGroupId = String(transferData?.targetGroupId || '').trim() || null
  const transferReason = String(transferData?.transferReason || '').trim()

  if (!targetClassId) throw new Error('Please select a target class.')
  if (!transferReason) throw new Error('Transfer reason is required.')

  const targetClass = store.classes.find((c) => c.id === targetClassId)
  if (!targetClass) throw new Error('Target class not found.')
  if (!targetClass.isActive) {
    throw new Error(`Cannot transfer into inactive class "${targetClass.sectionCode}".`)
  }
  assertDepartmentAccess(store, targetClass.departmentId, 'transfer students into target class')

  let targetGroupName = ''
  if (targetGroupId) {
    const grp = store.groups.find((g) => g.id === targetGroupId)
    if (!grp || grp.classId !== targetClassId) {
      throw new Error('Selected group does not belong to the target class.')
    }
    if (!grp.isActive) {
      throw new Error(`Cannot transfer into inactive group "${grp.name}".`)
    }
    targetGroupName = grp.name
  }

  if (existing.classId === targetClassId && (existing.groupName || '') === targetGroupName) {
    throw new Error('Student is already enrolled in this class and group.')
  }

  const now = new Date().toISOString()
  const today = now.slice(0, 10)

  store.studentEnrollments.forEach((enr) => {
    if (enr.studentId === id && enr.status === 'ACTIVE') {
      enr.status = 'TRANSFERRED'
      enr.endDate = today
    }
  })

  const nextEnrollment = {
    id: `enr-${id}-${Date.now().toString(36)}`,
    studentId: id,
    sessionId: targetClass.sessionId,
    departmentId: targetClass.departmentId,
    branchId: targetClass.branchId,
    academicYear: targetClass.academicYear,
    semester: targetClass.semester,
    classId: targetClass.id,
    groupId: targetGroupId,
    startDate: today,
    endDate: null,
    status: 'ACTIVE',
    transferReason,
    createdAt: now,
  }
  store.studentEnrollments.unshift(nextEnrollment)

  const eligibleSubjectIds = (existing.enrolledSubjectIds || []).filter((subjId) => {
    const subj = store.subjects.find((s) => s.id === subjId)
    return subj && subj.isActive && subj.offeredClassIds?.includes(targetClass.id)
  })

  store.students[idx] = {
    ...existing,
    sessionId: targetClass.sessionId,
    departmentId: targetClass.departmentId,
    branchId: targetClass.branchId,
    academicYear: targetClass.academicYear,
    semester: targetClass.semester,
    classId: targetClass.id,
    groupName: targetGroupName,
    enrolledSubjectIds: eligibleSubjectIds,
    updatedAt: now,
  }

  appendAuditLog(store, {
    departmentId: targetClass.departmentId,
    action: 'STUDENT_TRANSFER',
    entityType: 'STUDENT',
    entityId: id,
    entityLabel: `${existing.rollNumber} — ${existing.fullName}`,
    description: `Transferred student to ${targetClass.sectionCode}${targetGroupName ? ` (${targetGroupName})` : ''}. Reason: ${transferReason}`,
    previousValue: { classId: existing.classId, groupName: existing.groupName || null },
    newValue: {
      classId: targetClass.id,
      groupName: targetGroupName || null,
      reason: transferReason,
    },
  })
  saveStore(store)
  return structuredClone(store.students[idx])
}

// --- MODULE F: FACULTY ALLOCATION ---

function validateAllocationPayload(store, data, existing = null) {
  const sessionId = String(data?.sessionId ?? existing?.sessionId ?? '').trim()
  const departmentId = String(data?.departmentId ?? existing?.departmentId ?? '').trim()
  const branchId = String(data?.branchId ?? existing?.branchId ?? '').trim()
  const classId = String(data?.classId ?? existing?.classId ?? '').trim()
  const semester = Number(data?.semester ?? existing?.semester)
  const rawGroupId = data?.groupId !== undefined ? data.groupId : existing?.groupId
  const groupId = rawGroupId ? String(rawGroupId).trim() : null
  const subjectId = String(data?.subjectId ?? existing?.subjectId ?? '').trim()
  const facultyId = String(data?.facultyId ?? existing?.facultyId ?? '').trim()
  const isActive =
    typeof data?.isActive === 'boolean' ? data.isActive : (existing?.isActive ?? true)

  assertDepartmentAccess(
    store,
    departmentId,
    existing ? 'edit faculty allocations' : 'create faculty allocations'
  )

  const session = store.academicSessions.find((s) => s.id === sessionId)
  if (!session) throw new Error('Please select a valid academic session.')
  if (!existing && !session.isActive) {
    throw new Error('New allocations can only be created in an active academic session.')
  }

  const dept = store.departments.find((d) => d.id === departmentId)
  if (!dept) throw new Error('Please select a valid department.')

  const branch = store.branches.find((b) => b.id === branchId)
  if (!branch || branch.departmentId !== departmentId) {
    throw new Error('Selected branch does not belong to the chosen department.')
  }

  const cls = store.classes.find((c) => c.id === classId)
  if (!cls) throw new Error('Please select a valid class.')
  if (
    cls.sessionId !== sessionId ||
    cls.departmentId !== departmentId ||
    cls.branchId !== branchId ||
    Number(cls.semester) !== semester
  ) {
    throw new Error('Selected class does not match the session, department, branch, and semester.')
  }

  let groupName = 'All'
  if (groupId) {
    const grp = store.groups.find((g) => g.id === groupId)
    if (!grp || grp.classId !== classId) {
      throw new Error(`Selected group does not belong to class "${cls.sectionCode}".`)
    }
    if (!existing && !grp.isActive) {
      throw new Error(`Group "${grp.name}" is inactive.`)
    }
    groupName = grp.name
  }

  const subj = store.subjects.find((s) => s.id === subjectId)
  if (!subj) throw new Error('Please select a valid subject.')
  if (!existing && !subj.isActive) {
    throw new Error(`Subject "${subj.code}" is inactive.`)
  }
  if (!subj.offeredClassIds?.includes(classId) || Number(subj.semester) !== semester) {
    throw new Error(
      `Subject "${subj.code}" must be active and offered to class "${cls.sectionCode}" (Sem ${semester}).`
    )
  }

  const fac = store.faculty.find((f) => f.id === facultyId)
  if (!fac) throw new Error('Please select a valid faculty member.')
  if (!existing && !fac.isActive) {
    throw new Error(`Faculty "${fac.fullName}" is inactive and cannot receive new allocations.`)
  }
  if (fac.departmentId !== departmentId) {
    throw new Error(
      `Same-department allocation required: "${fac.fullName}" does not belong to ${dept.code}.`
    )
  }

  if (isActive) {
    const conflicting = store.facultyAllocations.find((alloc) => {
      if (alloc.id === existing?.id || !alloc.isActive) return false
      if (
        alloc.sessionId !== sessionId ||
        alloc.classId !== classId ||
        alloc.subjectId !== subjectId
      ) {
        return false
      }
      if (alloc.groupId === groupId && alloc.facultyId === facultyId) return true
      if (alloc.groupId === null || groupId === null) return true
      if (alloc.groupId === groupId) return true
      return false
    })

    if (conflicting) {
      throw new Error(
        `Conflicting active allocation exists for ${subj.code} in ${cls.sectionCode} (${
          conflicting.groupName || 'All'
        }).`
      )
    }
  }

  return {
    sessionId,
    departmentId,
    branchId,
    classId,
    semester,
    groupId,
    groupName,
    subjectId,
    facultyId,
    isActive,
  }
}

export function getMockFacultyAllocations(filters = {}) {
  const store = loadStore()
  const { activeRole, ownDept } = getDepartmentScopeContext(store)

  if (
    activeRole === 'DEPARTMENT_ADMIN' &&
    filters.departmentId &&
    filters.departmentId !== ownDept?.id
  ) {
    throw new Error('Access restricted: Department Admin can only view own department allocations.')
  }

  const list = store.facultyAllocations.filter((alloc) => {
    if (activeRole === 'DEPARTMENT_ADMIN' && (!ownDept || alloc.departmentId !== ownDept.id)) {
      return false
    }
    if (filters.sessionId && alloc.sessionId !== filters.sessionId) return false
    if (filters.departmentId && alloc.departmentId !== filters.departmentId) return false
    if (filters.branchId && alloc.branchId !== filters.branchId) return false
    if (filters.classId && alloc.classId !== filters.classId) return false
    if (filters.semester && Number(alloc.semester) !== Number(filters.semester)) return false
    if (filters.groupId !== undefined && filters.groupId !== '') {
      if (filters.groupId === 'ALL' && alloc.groupId !== null) return false
      if (filters.groupId !== 'ALL' && alloc.groupId !== filters.groupId) return false
    }
    if (filters.facultyId && alloc.facultyId !== filters.facultyId) return false
    if (filters.subjectId && alloc.subjectId !== filters.subjectId) return false
    if (filters.status === 'active' && !alloc.isActive) return false
    if (filters.status === 'inactive' && alloc.isActive) return false
    return true
  })

  return structuredClone(list)
}

export function createMockFacultyAllocation(data) {
  const store = loadStore()
  const validated = validateAllocationPayload(store, data, null)
  const now = new Date().toISOString()
  const newAlloc = {
    id: `alloc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    ...validated,
    allocatedAt: now,
    updatedAt: now,
  }
  store.facultyAllocations.unshift(newAlloc)
  appendAuditLog(store, {
    departmentId: validated.departmentId,
    action: 'CREATE',
    entityType: 'ALLOCATION',
    entityId: newAlloc.id,
    entityLabel: `${validated.subjectId} → ${validated.facultyId}`,
    description: `Created faculty allocation for class ${validated.classId}.`,
    previousValue: null,
    newValue: {
      subjectId: validated.subjectId,
      facultyId: validated.facultyId,
      groupId: validated.groupId,
    },
  })
  saveStore(store)
  return structuredClone(newAlloc)
}

export function updateMockFacultyAllocation(id, data) {
  const store = loadStore()
  const idx = store.facultyAllocations.findIndex((a) => a.id === id)
  if (idx === -1) throw new Error('Allocation not found.')

  const existing = store.facultyAllocations[idx]
  assertDepartmentAccess(store, existing.departmentId, 'edit faculty allocations')
  const validated = validateAllocationPayload(store, data, existing)

  store.facultyAllocations[idx] = {
    ...existing,
    ...validated,
    updatedAt: new Date().toISOString(),
  }
  saveStore(store)
  return structuredClone(store.facultyAllocations[idx])
}

export function setMockFacultyAllocationStatus(id, isActive) {
  const store = loadStore()
  const idx = store.facultyAllocations.findIndex((a) => a.id === id)
  if (idx === -1) throw new Error('Allocation not found.')

  const existing = store.facultyAllocations[idx]
  assertDepartmentAccess(store, existing.departmentId, 'change allocation status')
  if (isActive) {
    validateAllocationPayload(store, { ...existing, isActive: true }, existing)
  }

  store.facultyAllocations[idx] = {
    ...existing,
    isActive: Boolean(isActive),
    updatedAt: new Date().toISOString(),
  }
  saveStore(store)
  return structuredClone(store.facultyAllocations[idx])
}

function getScopedDepartmentId(store) {
  const deptCode = store.identities?.DEPARTMENT_ADMIN?.departmentCode || 'CSE'
  return store.departments.find((d) => d.code === deptCode)?.id || null
}

function appendAuditLog(store, entry) {
  const activeRole = getMockAdminPreviewRole()
  const identity = store.identities?.[activeRole] || store.identities?.SUPER_ADMIN || {}
  if (!Array.isArray(store.adminAuditLogs)) {
    store.adminAuditLogs = []
  }

  const record = {
    id: `audit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    actorUserId: identity.employeeCode || 'DEV-ADMIN',
    actorName: identity.fullName || 'Admin User',
    actorRole: activeRole,
    departmentId: entry.departmentId ?? null,
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId || null,
    entityLabel: entry.entityLabel || '',
    description: entry.description || '',
    previousValue: entry.previousValue ?? null,
    newValue: entry.newValue ?? null,
    timestamp: new Date().toISOString(),
    metadata: entry.metadata || {},
  }

  store.adminAuditLogs.unshift(record)
  return record
}

// ============================================================================
// MODULE G: CENTRAL TIMETABLE MANAGEMENT
// ============================================================================

const VALID_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const VALID_SLOT_TYPES = ['LECTURE', 'LAB', 'TUTORIAL', 'WORKSHOP']

function parseTimeToMinutes(timeStr) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(timeStr || '').trim())
  if (!match) return null
  return Number(match[1]) * 60 + Number(match[2])
}

function validateAndBuildTimetablePayload(store, data, existingSlot = null) {
  const sessionId = String(data?.sessionId ?? existingSlot?.sessionId ?? '').trim()
  const departmentId = String(data?.departmentId ?? existingSlot?.departmentId ?? '').trim()
  const branchId = String(data?.branchId ?? existingSlot?.branchId ?? '').trim()
  const classId = String(data?.classId ?? existingSlot?.classId ?? '').trim()
  const rawGroupId = data?.groupId !== undefined ? data.groupId : existingSlot?.groupId
  const groupId = rawGroupId ? String(rawGroupId).trim() : null
  const subjectId = String(data?.subjectId ?? existingSlot?.subjectId ?? '').trim()
  const facultyId = String(data?.facultyId ?? existingSlot?.facultyId ?? '').trim()
  const room = String(data?.room ?? existingSlot?.room ?? '').trim()
  const dayOfWeek = String(data?.dayOfWeek ?? existingSlot?.dayOfWeek ?? '')
    .trim()
    .toUpperCase()
  const startTime = String(data?.startTime ?? existingSlot?.startTime ?? '').trim()
  const endTime = String(data?.endTime ?? existingSlot?.endTime ?? '').trim()
  const periodNumber = Number(data?.periodNumber ?? existingSlot?.periodNumber ?? 1)
  const slotType = String(data?.slotType ?? existingSlot?.slotType ?? 'LECTURE')
    .trim()
    .toUpperCase()

  const session = store.academicSessions.find((s) => s.id === sessionId)
  if (!session || !session.isActive) {
    throw new Error('Selected academic session must exist and be active.')
  }

  const dept = store.departments.find((d) => d.id === departmentId)
  if (!dept || !dept.isActive) {
    throw new Error('Selected department must exist and be active.')
  }

  const branch = store.branches.find((b) => b.id === branchId)
  if (!branch || !branch.isActive || branch.departmentId !== departmentId) {
    throw new Error('Selected branch must be active and belong to the chosen department.')
  }

  const cls = store.classes.find((c) => c.id === classId)
  if (
    !cls ||
    !cls.isActive ||
    cls.sessionId !== sessionId ||
    cls.departmentId !== departmentId ||
    cls.branchId !== branchId
  ) {
    throw new Error('Selected class must be active and match session, department, and branch.')
  }

  if (groupId) {
    const grp = store.groups.find((g) => g.id === groupId)
    if (!grp || !grp.isActive || grp.classId !== classId) {
      throw new Error('Selected group must be active and belong to the selected class.')
    }
  }

  const subject = store.subjects.find((s) => s.id === subjectId)
  if (!subject || !subject.isActive) {
    throw new Error('Selected subject must exist and be active.')
  }
  if (
    subject.departmentId !== departmentId ||
    subject.branchId !== branchId ||
    !Array.isArray(subject.offeredClassIds) ||
    !subject.offeredClassIds.includes(classId)
  ) {
    throw new Error('Selected subject is not offered to the chosen class.')
  }

  const fac = store.faculty.find((f) => f.id === facultyId)
  if (!fac || !fac.isActive) {
    throw new Error('Selected faculty member must exist and be active.')
  }
  if (fac.departmentId !== departmentId) {
    throw new Error('Selected faculty member must belong to the same department.')
  }

  if (!room) throw new Error('Classroom or lab room is required.')
  if (!VALID_DAYS.includes(dayOfWeek)) {
    throw new Error('Day of week must be between MON and SAT.')
  }
  if (!VALID_SLOT_TYPES.includes(slotType)) {
    throw new Error('Invalid slot type selected.')
  }
  if (!Number.isInteger(periodNumber) || periodNumber < 1 || periodNumber > 12) {
    throw new Error('Period number must be between 1 and 12.')
  }

  const startMins = parseTimeToMinutes(startTime)
  const endMins = parseTimeToMinutes(endTime)
  if (startMins === null || endMins === null) {
    throw new Error('Start time and end time must use valid HH:MM format.')
  }
  if (endMins <= startMins) {
    throw new Error('End time must be later than start time.')
  }

  const otherSlots = (store.timetableSlots || []).filter(
    (slot) =>
      slot.id !== existingSlot?.id &&
      slot.status !== 'ARCHIVED' &&
      slot.sessionId === sessionId &&
      slot.dayOfWeek === dayOfWeek
  )

  for (const other of otherSlots) {
    const otherStart = parseTimeToMinutes(other.startTime)
    const otherEnd = parseTimeToMinutes(other.endTime)
    if (otherStart === null || otherEnd === null) continue
    const overlaps = startMins < otherEnd && otherStart < endMins
    if (!overlaps) continue

    if (
      other.classId === classId &&
      other.subjectId === subjectId &&
      (other.groupId || null) === groupId &&
      other.startTime === startTime &&
      other.endTime === endTime
    ) {
      throw new Error('Duplicate timetable slot already exists for this time and class.')
    }

    if (other.facultyId === facultyId) {
      throw new Error(
        `Faculty conflict: ${fac.fullName} is already scheduled (${other.startTime}–${other.endTime}) on ${dayOfWeek}.`
      )
    }

    if (other.room.trim().toUpperCase() === room.toUpperCase()) {
      throw new Error(
        `Room conflict: ${room} is already booked (${other.startTime}–${other.endTime}) on ${dayOfWeek}.`
      )
    }

    if (other.classId === classId) {
      if (!other.groupId || !groupId || other.groupId === groupId) {
        throw new Error(
          `Class/Group conflict: ${cls.displayName || cls.sectionCode} already has a session (${other.startTime}–${other.endTime}) on ${dayOfWeek}.`
        )
      }
    }
  }

  return {
    sessionId,
    departmentId,
    branchId,
    classId,
    groupId,
    subjectId,
    facultyId,
    room,
    dayOfWeek,
    startTime,
    endTime,
    periodNumber,
    slotType,
  }
}

export function getMockTimetableSlots(filters = {}) {
  const store = loadStore()
  const activeRole = getMockAdminPreviewRole()
  const scopedDeptId = getScopedDepartmentId(store)

  const list = (store.timetableSlots || []).filter((slot) => {
    if (activeRole === 'DEPARTMENT_ADMIN') {
      if (slot.departmentId !== scopedDeptId) return false
      if (slot.status !== 'PUBLISHED') return false
    }
    if (filters.sessionId && slot.sessionId !== filters.sessionId) return false
    if (filters.departmentId && slot.departmentId !== filters.departmentId) return false
    if (filters.branchId && slot.branchId !== filters.branchId) return false
    if (filters.classId && slot.classId !== filters.classId) return false
    if (filters.groupId === 'NONE' && slot.groupId !== null) return false
    if (filters.groupId && filters.groupId !== 'NONE' && slot.groupId !== filters.groupId) {
      return false
    }
    if (filters.dayOfWeek && slot.dayOfWeek !== filters.dayOfWeek) return false
    if (filters.facultyId && slot.facultyId !== filters.facultyId) return false
    if (filters.room && slot.room.toUpperCase() !== String(filters.room).trim().toUpperCase()) {
      return false
    }
    if (filters.status && slot.status !== filters.status) return false
    return true
  })

  return structuredClone(list)
}

export function getMockTimetableSlotById(id) {
  const store = loadStore()
  const slot = (store.timetableSlots || []).find((s) => s.id === id)
  if (!slot) throw new Error('Timetable slot not found.')
  if (getMockAdminPreviewRole() === 'DEPARTMENT_ADMIN') {
    assertDepartmentAccess(store, slot.departmentId, 'view timetable')
    if (slot.status !== 'PUBLISHED') {
      throw new Error('Department Admin can only view published timetable slots.')
    }
  }
  return structuredClone(slot)
}

export function createMockTimetableSlot(data) {
  assertSuperAdmin('create timetable slots')
  const store = loadStore()
  const validated = validateAndBuildTimetablePayload(store, data, null)
  const now = new Date().toISOString()

  const newSlot = {
    id: `tt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    ...validated,
    status: 'DRAFT',
    createdAt: now,
    updatedAt: now,
  }

  store.timetableSlots.unshift(newSlot)
  const cls = store.classes.find((c) => c.id === validated.classId)
  const sub = store.subjects.find((s) => s.id === validated.subjectId)
  appendAuditLog(store, {
    departmentId: validated.departmentId,
    action: 'CREATE',
    entityType: 'TIMETABLE',
    entityId: newSlot.id,
    entityLabel: `${cls?.sectionCode || validated.classId} • ${sub?.code || ''} (${validated.dayOfWeek} ${validated.startTime})`,
    description: `Created draft timetable slot in ${validated.room}.`,
    previousValue: null,
    newValue: {
      dayOfWeek: validated.dayOfWeek,
      startTime: validated.startTime,
      endTime: validated.endTime,
      room: validated.room,
      status: 'DRAFT',
    },
  })
  saveStore(store)
  return structuredClone(newSlot)
}

export function updateMockTimetableSlot(id, data) {
  assertSuperAdmin('edit timetable slots')
  const store = loadStore()
  const idx = (store.timetableSlots || []).findIndex((s) => s.id === id)
  if (idx === -1) throw new Error('Timetable slot not found.')

  const existing = store.timetableSlots[idx]
  if (existing.status === 'PUBLISHED') {
    throw new Error(
      'Published timetable slots cannot be silently overwritten. Archive this slot or create a draft revision.'
    )
  }
  if (existing.status === 'ARCHIVED') {
    throw new Error('Archived timetable slots are read-only.')
  }

  const validated = validateAndBuildTimetablePayload(store, data, existing)
  const updated = {
    ...existing,
    ...validated,
    updatedAt: new Date().toISOString(),
  }

  store.timetableSlots[idx] = updated
  appendAuditLog(store, {
    departmentId: updated.departmentId,
    action: 'UPDATE',
    entityType: 'TIMETABLE',
    entityId: updated.id,
    entityLabel: `${updated.dayOfWeek} ${updated.startTime}–${updated.endTime} (${updated.room})`,
    description: 'Updated draft timetable slot.',
    previousValue: {
      dayOfWeek: existing.dayOfWeek,
      startTime: existing.startTime,
      endTime: existing.endTime,
      room: existing.room,
      facultyId: existing.facultyId,
    },
    newValue: {
      dayOfWeek: updated.dayOfWeek,
      startTime: updated.startTime,
      endTime: updated.endTime,
      room: updated.room,
      facultyId: updated.facultyId,
    },
  })
  saveStore(store)
  return structuredClone(updated)
}

export function setMockTimetableSlotStatus(id, nextStatus) {
  assertSuperAdmin('update timetable slot status')
  const store = loadStore()
  const idx = (store.timetableSlots || []).findIndex((s) => s.id === id)
  if (idx === -1) throw new Error('Timetable slot not found.')

  const existing = store.timetableSlots[idx]
  const normalized = String(nextStatus || '').toUpperCase()
  if (!['DRAFT', 'ARCHIVED'].includes(normalized)) {
    throw new Error('Use publishTimetable to publish draft slots, or set status to DRAFT/ARCHIVED.')
  }

  if (normalized === 'DRAFT' && existing.status === 'PUBLISHED') {
    throw new Error(
      'Published slots cannot be reverted in place. Create a draft revision or archive.'
    )
  }

  store.timetableSlots[idx] = {
    ...existing,
    status: normalized,
    updatedAt: new Date().toISOString(),
  }

  appendAuditLog(store, {
    departmentId: existing.departmentId,
    action: normalized === 'ARCHIVED' ? 'ARCHIVE' : 'UPDATE',
    entityType: 'TIMETABLE',
    entityId: existing.id,
    entityLabel: `${existing.dayOfWeek} ${existing.startTime}–${existing.endTime}`,
    description: `Changed timetable slot status from ${existing.status} to ${normalized}.`,
    previousValue: { status: existing.status },
    newValue: { status: normalized },
  })
  saveStore(store)
  return structuredClone(store.timetableSlots[idx])
}

export function publishMockTimetable({ sessionId, departmentId, classId, notes = '' } = {}) {
  assertSuperAdmin('publish timetable')
  const store = loadStore()

  const matchingDrafts = (store.timetableSlots || []).filter((slot) => {
    if (slot.status !== 'DRAFT') return false
    if (sessionId && slot.sessionId !== sessionId) return false
    if (departmentId && slot.departmentId !== departmentId) return false
    if (classId && slot.classId !== classId) return false
    return true
  })

  if (matchingDrafts.length === 0) {
    throw new Error('No draft timetable slots found matching the selected scope to publish.')
  }

  const now = new Date().toISOString()
  const draftIds = new Set(matchingDrafts.map((d) => d.id))
  store.timetableSlots = store.timetableSlots.map((slot) =>
    draftIds.has(slot.id) ? { ...slot, status: 'PUBLISHED', updatedAt: now } : slot
  )

  const targetDeptId = departmentId || matchingDrafts[0].departmentId
  const targetSessionId = sessionId || matchingDrafts[0].sessionId
  const targetClassId = classId || matchingDrafts[0].classId

  const existingVersions = (store.timetableVersions || []).filter(
    (v) => v.sessionId === targetSessionId && v.classId === targetClassId
  )
  const nextVersionNum =
    existingVersions.reduce((max, v) => Math.max(max, Number(v.versionNumber) || 0), 0) + 1

  const identity = store.identities?.SUPER_ADMIN || {}
  const versionEntry = {
    id: `tt-ver-${Date.now().toString(36)}`,
    sessionId: targetSessionId,
    departmentId: targetDeptId,
    classId: targetClassId,
    versionNumber: nextVersionNum,
    status: 'PUBLISHED',
    slotCount: matchingDrafts.length,
    publishedBy: identity.fullName || 'Super Admin',
    publishedAt: now,
    notes: String(notes || '').trim() || `Published ${matchingDrafts.length} slot(s).`,
  }

  store.timetableVersions.unshift(versionEntry)

  const cls = store.classes.find((c) => c.id === targetClassId)
  appendAuditLog(store, {
    departmentId: targetDeptId,
    action: 'PUBLISH',
    entityType: 'TIMETABLE',
    entityId: versionEntry.id,
    entityLabel: `${cls?.displayName || cls?.sectionCode || 'Scope'} v${nextVersionNum}`,
    description: `Published ${matchingDrafts.length} timetable slot(s) as version ${nextVersionNum}.`,
    previousValue: { status: 'DRAFT', draftSlots: matchingDrafts.length },
    newValue: {
      status: 'PUBLISHED',
      versionNumber: nextVersionNum,
      slotCount: matchingDrafts.length,
    },
  })

  saveStore(store)
  return structuredClone(versionEntry)
}

export function getMockTimetableVersions(filters = {}) {
  const store = loadStore()
  const activeRole = getMockAdminPreviewRole()
  const scopedDeptId = getScopedDepartmentId(store)

  const list = (store.timetableVersions || []).filter((ver) => {
    if (activeRole === 'DEPARTMENT_ADMIN' && ver.departmentId !== scopedDeptId) return false
    if (filters.sessionId && ver.sessionId !== filters.sessionId) return false
    if (filters.departmentId && ver.departmentId !== filters.departmentId) return false
    if (filters.classId && ver.classId !== filters.classId) return false
    return true
  })

  return structuredClone(list)
}

// ============================================================================
// MODULE H: ATTENDANCE MANAGEMENT & AUDITED CORRECTIONS
// ============================================================================

const VALID_ATTENDANCE_STATUSES = ['PRESENT', 'ABSENT', 'EXEMPT']

export function getMockAdminAttendance(filters = {}) {
  const store = loadStore()
  const activeRole = getMockAdminPreviewRole()
  const scopedDeptId = getScopedDepartmentId(store)

  const list = (store.adminAttendanceRecords || []).filter((rec) => {
    if (activeRole === 'DEPARTMENT_ADMIN' && rec.departmentId !== scopedDeptId) return false
    if (filters.sessionId && rec.sessionId !== filters.sessionId) return false
    if (filters.departmentId && rec.departmentId !== filters.departmentId) return false
    if (filters.classId && rec.classId !== filters.classId) return false
    if (filters.groupId && rec.groupId !== filters.groupId) return false
    if (filters.subjectId && rec.subjectId !== filters.subjectId) return false
    if (filters.facultyId && rec.facultyId !== filters.facultyId) return false
    if (filters.status && rec.status !== filters.status) return false
    if (filters.dateFrom && rec.attendanceDate < filters.dateFrom) return false
    if (filters.dateTo && rec.attendanceDate > filters.dateTo) return false
    return true
  })

  return structuredClone(list)
}

export function getMockAdminAttendanceRecord(id) {
  const store = loadStore()
  const rec = (store.adminAttendanceRecords || []).find((r) => r.id === id)
  if (!rec) throw new Error('Attendance record not found.')
  assertDepartmentAccess(store, rec.departmentId, 'view attendance record')
  return structuredClone(rec)
}

export function correctMockAdminAttendance(id, { correctedStatus, reason } = {}) {
  const store = loadStore()
  const idx = (store.adminAttendanceRecords || []).findIndex((r) => r.id === id)
  if (idx === -1) throw new Error('Attendance record not found.')

  const existing = store.adminAttendanceRecords[idx]
  assertDepartmentAccess(store, existing.departmentId, 'correct attendance')

  const nextStatus = String(correctedStatus || '')
    .trim()
    .toUpperCase()
  const cleanReason = String(reason || '').trim()

  if (!VALID_ATTENDANCE_STATUSES.includes(nextStatus)) {
    throw new Error('Corrected status must be PRESENT, ABSENT, or EXEMPT.')
  }
  if (!cleanReason) {
    throw new Error('A mandatory correction reason is required.')
  }
  if (nextStatus === existing.status) {
    throw new Error('Corrected status must differ from the current attendance status.')
  }

  const now = new Date().toISOString()
  const activeRole = getMockAdminPreviewRole()
  const identity = store.identities?.[activeRole] || {}

  const updatedRecord = {
    ...existing,
    status: nextStatus,
    updatedAt: now,
  }

  const correctionEntry = {
    id: `att-corr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    attendanceRecordId: existing.id,
    studentId: existing.studentId,
    departmentId: existing.departmentId,
    classId: existing.classId,
    subjectId: existing.subjectId,
    attendanceDate: existing.attendanceDate,
    previousStatus: existing.status,
    correctedStatus: nextStatus,
    reason: cleanReason,
    correctedBy: `${identity.fullName || 'Admin'} (${activeRole})`,
    correctedAt: now,
  }

  store.adminAttendanceRecords[idx] = updatedRecord
  if (!Array.isArray(store.attendanceCorrections)) {
    store.attendanceCorrections = []
  }
  store.attendanceCorrections.unshift(correctionEntry)

  const stu = store.students.find((s) => s.id === existing.studentId)
  const sub = store.subjects.find((s) => s.id === existing.subjectId)

  appendAuditLog(store, {
    departmentId: existing.departmentId,
    action: 'ATTENDANCE_CORRECTION',
    entityType: 'ATTENDANCE',
    entityId: existing.id,
    entityLabel: `${stu?.rollNumber || existing.studentId} • ${sub?.code || existing.subjectId} (${existing.attendanceDate})`,
    description: `Corrected attendance from ${existing.status} to ${nextStatus}. Reason: ${cleanReason}`,
    previousValue: { status: existing.status },
    newValue: { status: nextStatus, reason: cleanReason },
  })

  saveStore(store)
  return {
    record: structuredClone(updatedRecord),
    correction: structuredClone(correctionEntry),
  }
}

export function getMockAttendanceCorrections(filters = {}) {
  const store = loadStore()
  const activeRole = getMockAdminPreviewRole()
  const scopedDeptId = getScopedDepartmentId(store)

  const list = (store.attendanceCorrections || []).filter((corr) => {
    if (activeRole === 'DEPARTMENT_ADMIN' && corr.departmentId !== scopedDeptId) return false
    if (filters.departmentId && corr.departmentId !== filters.departmentId) return false
    if (filters.classId && corr.classId !== filters.classId) return false
    if (filters.subjectId && corr.subjectId !== filters.subjectId) return false
    return true
  })

  return structuredClone(list)
}

// ============================================================================
// MODULE I: ACADEMIC CALENDAR MANAGEMENT
// ============================================================================

const VALID_EVENT_TYPES = [
  'HOLIDAY',
  'EXAMINATION',
  'ACADEMIC_EVENT',
  'REGISTRATION',
  'DEADLINE',
  'WORKSHOP',
  'OTHER',
]
const VALID_AUDIENCES = ['ALL', 'STUDENTS', 'FACULTY', 'ADMIN']

function validateAndBuildCalendarEventPayload(store, data, existing = null) {
  const sessionId = String(data?.sessionId ?? existing?.sessionId ?? '').trim()
  const title = String(data?.title ?? existing?.title ?? '').trim()
  const description = String(data?.description ?? existing?.description ?? '').trim()
  const eventType = String(data?.eventType ?? existing?.eventType ?? 'ACADEMIC_EVENT')
    .trim()
    .toUpperCase()
  const startDate = String(data?.startDate ?? existing?.startDate ?? '').trim()
  const endDate = String(data?.endDate ?? existing?.endDate ?? '').trim()
  const isAllDay =
    typeof data?.isAllDay === 'boolean' ? data.isAllDay : (existing?.isAllDay ?? true)
  const startTime = isAllDay ? null : String(data?.startTime ?? existing?.startTime ?? '').trim()
  const endTime = isAllDay ? null : String(data?.endTime ?? existing?.endTime ?? '').trim()
  const audience = String(data?.audience ?? existing?.audience ?? 'ALL')
    .trim()
    .toUpperCase()
  const departmentIds = Array.isArray(data?.departmentIds)
    ? data.departmentIds.filter(Boolean)
    : existing?.departmentIds || []

  if (!title) throw new Error('Event title is required.')
  if (!VALID_EVENT_TYPES.includes(eventType)) throw new Error('Invalid calendar event type.')
  if (!VALID_AUDIENCES.includes(audience)) throw new Error('Invalid event audience.')

  const session = store.academicSessions.find((s) => s.id === sessionId)
  if (!session) throw new Error('Selected academic session does not exist.')

  if (!startDate || !endDate) throw new Error('Start date and end date are required.')
  if (endDate < startDate) throw new Error('End date must be on or after start date.')

  if (!isAllDay) {
    const startMins = parseTimeToMinutes(startTime)
    const endMins = parseTimeToMinutes(endTime)
    if (startMins === null || endMins === null) {
      throw new Error('Timed events require valid start and end times (HH:MM).')
    }
    if (startDate === endDate && endMins <= startMins) {
      throw new Error('End time must be later than start time for same-day events.')
    }
  }

  for (const deptId of departmentIds) {
    if (!store.departments.some((d) => d.id === deptId)) {
      throw new Error('Selected department reference does not exist.')
    }
  }

  return {
    sessionId,
    title,
    description,
    eventType,
    startDate,
    endDate,
    startTime,
    endTime,
    audience,
    departmentIds,
    isAllDay,
  }
}

export function getMockAcademicCalendarEvents(filters = {}) {
  const store = loadStore()
  const activeRole = getMockAdminPreviewRole()
  const scopedDeptId = getScopedDepartmentId(store)

  const list = (store.academicCalendarEvents || []).filter((evt) => {
    if (activeRole === 'DEPARTMENT_ADMIN') {
      if (evt.status !== 'PUBLISHED') return false
      if (
        Array.isArray(evt.departmentIds) &&
        evt.departmentIds.length > 0 &&
        !evt.departmentIds.includes(scopedDeptId)
      ) {
        return false
      }
    }
    if (filters.sessionId && evt.sessionId !== filters.sessionId) return false
    if (filters.eventType && evt.eventType !== filters.eventType) return false
    if (filters.status && evt.status !== filters.status) return false
    return true
  })

  return structuredClone(list)
}

export function createMockAcademicCalendarEvent(data) {
  assertSuperAdmin('create academic calendar events')
  const store = loadStore()
  const validated = validateAndBuildCalendarEventPayload(store, data, null)
  const now = new Date().toISOString()
  const initialStatus =
    String(data?.status || 'DRAFT').toUpperCase() === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT'

  const newEvent = {
    id: `cal-adm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    ...validated,
    status: initialStatus,
    createdAt: now,
    updatedAt: now,
    publishedAt: initialStatus === 'PUBLISHED' ? now : null,
  }

  store.academicCalendarEvents.unshift(newEvent)
  appendAuditLog(store, {
    departmentId: validated.departmentIds?.[0] || null,
    action: initialStatus === 'PUBLISHED' ? 'PUBLISH' : 'CREATE',
    entityType: 'ACADEMIC_CALENDAR',
    entityId: newEvent.id,
    entityLabel: newEvent.title,
    description: `${initialStatus === 'PUBLISHED' ? 'Created & published' : 'Created draft'} calendar event (${newEvent.startDate} to ${newEvent.endDate}).`,
    previousValue: null,
    newValue: { title: newEvent.title, eventType: newEvent.eventType, status: initialStatus },
  })
  saveStore(store)
  return structuredClone(newEvent)
}

export function updateMockAcademicCalendarEvent(id, data) {
  assertSuperAdmin('edit academic calendar events')
  const store = loadStore()
  const idx = (store.academicCalendarEvents || []).findIndex((e) => e.id === id)
  if (idx === -1) throw new Error('Calendar event not found.')

  const existing = store.academicCalendarEvents[idx]
  if (existing.status === 'PUBLISHED') {
    throw new Error(
      'Published calendar events cannot be silently overwritten. Archive the event or unpublish to draft first.'
    )
  }
  if (existing.status === 'ARCHIVED') {
    throw new Error('Archived calendar events are read-only.')
  }

  const validated = validateAndBuildCalendarEventPayload(store, data, existing)
  const updated = {
    ...existing,
    ...validated,
    updatedAt: new Date().toISOString(),
  }

  store.academicCalendarEvents[idx] = updated
  appendAuditLog(store, {
    departmentId: updated.departmentIds?.[0] || null,
    action: 'UPDATE',
    entityType: 'ACADEMIC_CALENDAR',
    entityId: updated.id,
    entityLabel: updated.title,
    description: `Updated draft calendar event "${updated.title}".`,
    previousValue: {
      title: existing.title,
      startDate: existing.startDate,
      endDate: existing.endDate,
      eventType: existing.eventType,
    },
    newValue: {
      title: updated.title,
      startDate: updated.startDate,
      endDate: updated.endDate,
      eventType: updated.eventType,
    },
  })
  saveStore(store)
  return structuredClone(updated)
}

export function setMockAcademicCalendarEventStatus(id, nextStatus) {
  assertSuperAdmin('change academic calendar event status')
  const store = loadStore()
  const idx = (store.academicCalendarEvents || []).findIndex((e) => e.id === id)
  if (idx === -1) throw new Error('Calendar event not found.')

  const existing = store.academicCalendarEvents[idx]
  const normalized = String(nextStatus || '').toUpperCase()
  if (!['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(normalized)) {
    throw new Error('Invalid calendar event status.')
  }

  if (normalized === 'DELETED' && existing.status !== 'DRAFT') {
    throw new Error('Only draft calendar events can be deleted.')
  }

  const now = new Date().toISOString()
  store.academicCalendarEvents[idx] = {
    ...existing,
    status: normalized,
    updatedAt: now,
    publishedAt: normalized === 'PUBLISHED' ? existing.publishedAt || now : existing.publishedAt,
  }

  const actionMap = {
    PUBLISHED: 'PUBLISH',
    DRAFT: 'UNPUBLISH',
    ARCHIVED: 'ARCHIVE',
  }

  appendAuditLog(store, {
    departmentId: existing.departmentIds?.[0] || null,
    action: actionMap[normalized] || 'UPDATE',
    entityType: 'ACADEMIC_CALENDAR',
    entityId: existing.id,
    entityLabel: existing.title,
    description: `Changed calendar event status from ${existing.status} to ${normalized}.`,
    previousValue: { status: existing.status },
    newValue: { status: normalized },
  })
  saveStore(store)
  return structuredClone(store.academicCalendarEvents[idx])
}

export function deleteMockAcademicCalendarDraft(id) {
  assertSuperAdmin('delete draft calendar events')
  const store = loadStore()
  const idx = (store.academicCalendarEvents || []).findIndex((e) => e.id === id)
  if (idx === -1) throw new Error('Calendar event not found.')

  const existing = store.academicCalendarEvents[idx]
  if (existing.status !== 'DRAFT') {
    throw new Error('Only DRAFT calendar events can be deleted. Archive published events instead.')
  }

  store.academicCalendarEvents.splice(idx, 1)
  appendAuditLog(store, {
    departmentId: existing.departmentIds?.[0] || null,
    action: 'ARCHIVE',
    entityType: 'ACADEMIC_CALENDAR',
    entityId: existing.id,
    entityLabel: existing.title,
    description: `Removed draft calendar event "${existing.title}".`,
    previousValue: { title: existing.title, status: 'DRAFT' },
    newValue: null,
  })
  saveStore(store)
  return { deleted: true, id }
}

// ============================================================================
// MODULE J: USER & ACCESS MANAGEMENT (SUPER ADMIN ONLY)
// ============================================================================

const VALID_ADMIN_USER_ROLES = ['SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'FACULTY', 'STUDENT']

function validateAndBuildUserPayload(store, data, existing = null) {
  const displayName = String(data?.displayName ?? existing?.displayName ?? '').trim()
  const email = String(data?.email ?? existing?.email ?? '')
    .trim()
    .toLowerCase()
  const username = String(data?.username ?? existing?.username ?? '').trim()
  const role = String(data?.role ?? existing?.role ?? '')
    .trim()
    .toUpperCase()
  let departmentId = data?.departmentId !== undefined ? data.departmentId : existing?.departmentId
  departmentId = departmentId ? String(departmentId).trim() : null
  let linkedFacultyId =
    data?.linkedFacultyId !== undefined ? data.linkedFacultyId : existing?.linkedFacultyId
  linkedFacultyId = linkedFacultyId ? String(linkedFacultyId).trim() : null
  let linkedStudentId =
    data?.linkedStudentId !== undefined ? data.linkedStudentId : existing?.linkedStudentId
  linkedStudentId = linkedStudentId ? String(linkedStudentId).trim() : null
  const isActive =
    typeof data?.isActive === 'boolean' ? data.isActive : (existing?.isActive ?? true)

  if (!displayName) throw new Error('Display name is required.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('A valid email address is required.')
  }
  if (!VALID_ADMIN_USER_ROLES.includes(role)) {
    throw new Error('Invalid user role selected.')
  }

  if (
    (store.adminUsers || []).some((u) => u.id !== existing?.id && u.email.toLowerCase() === email)
  ) {
    throw new Error(`Email "${email}" is already assigned to another user record.`)
  }

  if (role === 'SUPER_ADMIN') {
    departmentId = null
    linkedFacultyId = null
    linkedStudentId = null
  } else if (role === 'DEPARTMENT_ADMIN') {
    linkedFacultyId = null
    linkedStudentId = null
    const dept = store.departments.find((d) => d.id === departmentId && d.isActive)
    if (!dept) {
      throw new Error('Department Admin role requires an active department assignment.')
    }
  } else if (role === 'FACULTY') {
    linkedStudentId = null
    const fac = store.faculty.find((f) => f.id === linkedFacultyId)
    if (!fac) {
      throw new Error('Faculty role requires a valid linked faculty profile.')
    }
    if (departmentId && fac.departmentId !== departmentId) {
      throw new Error('Selected faculty profile belongs to a different department.')
    }
    departmentId = fac.departmentId
  } else if (role === 'STUDENT') {
    linkedFacultyId = null
    const stu = store.students.find((s) => s.id === linkedStudentId)
    if (!stu) {
      throw new Error('Student role requires a valid linked student profile.')
    }
    if (departmentId && stu.departmentId !== departmentId) {
      throw new Error('Selected student profile belongs to a different department.')
    }
    departmentId = stu.departmentId
  }

  if (existing && existing.role === 'SUPER_ADMIN' && (role !== 'SUPER_ADMIN' || !isActive)) {
    const otherActiveSuperAdmins = (store.adminUsers || []).filter(
      (u) => u.id !== existing.id && u.role === 'SUPER_ADMIN' && u.isActive
    )
    if (otherActiveSuperAdmins.length === 0) {
      throw new Error('Cannot demote or deactivate the only active Super Admin account.')
    }
  }

  return {
    displayName,
    email,
    username,
    role,
    departmentId,
    linkedFacultyId,
    linkedStudentId,
    isActive,
  }
}

export function getMockAdminUsers(filters = {}) {
  assertSuperAdmin('view user and access records')
  const store = loadStore()
  const q = String(filters.search || '')
    .trim()
    .toLowerCase()

  const list = (store.adminUsers || []).filter((usr) => {
    if (filters.role && usr.role !== filters.role) return false
    if (filters.departmentId && usr.departmentId !== filters.departmentId) return false
    if (typeof filters.isActive === 'boolean' && usr.isActive !== filters.isActive) return false
    if (q) {
      const hay = [usr.displayName, usr.email, usr.username].filter(Boolean).join(' ').toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return structuredClone(list)
}

export function getMockAdminUserById(id) {
  assertSuperAdmin('view user record')
  const store = loadStore()
  const usr = (store.adminUsers || []).find((u) => u.id === id)
  if (!usr) throw new Error('User record not found.')
  return structuredClone(usr)
}

export function createMockAdminUser(data) {
  assertSuperAdmin('create synthetic user records')
  const store = loadStore()
  const validated = validateAndBuildUserPayload(store, data, null)
  const now = new Date().toISOString()

  const newUser = {
    id: `usr-adm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    ...validated,
    createdAt: now,
    updatedAt: now,
  }

  store.adminUsers.unshift(newUser)
  appendAuditLog(store, {
    departmentId: validated.departmentId,
    action: 'CREATE',
    entityType: 'USER',
    entityId: newUser.id,
    entityLabel: `${newUser.displayName} (${newUser.role})`,
    description: `Created synthetic user "${newUser.email}" with role ${newUser.role}.`,
    previousValue: null,
    newValue: { email: newUser.email, role: newUser.role, departmentId: newUser.departmentId },
  })
  saveStore(store)
  return structuredClone(newUser)
}

export function updateMockAdminUser(id, data) {
  assertSuperAdmin('update synthetic user records')
  const store = loadStore()
  const idx = (store.adminUsers || []).findIndex((u) => u.id === id)
  if (idx === -1) throw new Error('User record not found.')

  const existing = store.adminUsers[idx]
  const validated = validateAndBuildUserPayload(store, data, existing)

  const updated = {
    ...existing,
    ...validated,
    updatedAt: new Date().toISOString(),
  }

  store.adminUsers[idx] = updated
  appendAuditLog(store, {
    departmentId: updated.departmentId,
    action: existing.role !== updated.role ? 'ROLE_CHANGE' : 'UPDATE',
    entityType: 'USER',
    entityId: updated.id,
    entityLabel: `${updated.displayName} (${updated.role})`,
    description:
      existing.role !== updated.role
        ? `Updated user role from ${existing.role} to ${updated.role}.`
        : `Updated user record for ${updated.email}.`,
    previousValue: {
      role: existing.role,
      departmentId: existing.departmentId,
      isActive: existing.isActive,
    },
    newValue: {
      role: updated.role,
      departmentId: updated.departmentId,
      isActive: updated.isActive,
    },
  })
  saveStore(store)
  return structuredClone(updated)
}

export function setMockAdminUserStatus(id, isActive) {
  assertSuperAdmin('change synthetic user status')
  const store = loadStore()
  const idx = (store.adminUsers || []).findIndex((u) => u.id === id)
  if (idx === -1) throw new Error('User record not found.')

  const existing = store.adminUsers[idx]
  const nextActive = Boolean(isActive)

  if (existing.role === 'SUPER_ADMIN' && !nextActive) {
    const otherActiveSuperAdmins = (store.adminUsers || []).filter(
      (u) => u.id !== existing.id && u.role === 'SUPER_ADMIN' && u.isActive
    )
    if (otherActiveSuperAdmins.length === 0) {
      throw new Error('Cannot deactivate the only active Super Admin account.')
    }
  }

  store.adminUsers[idx] = {
    ...existing,
    isActive: nextActive,
    updatedAt: new Date().toISOString(),
  }

  appendAuditLog(store, {
    departmentId: existing.departmentId,
    action: nextActive ? 'ACTIVATE' : 'DEACTIVATE',
    entityType: 'USER',
    entityId: existing.id,
    entityLabel: `${existing.displayName} (${existing.role})`,
    description: `${nextActive ? 'Activated' : 'Deactivated'} synthetic user ${existing.email}.`,
    previousValue: { isActive: existing.isActive },
    newValue: { isActive: nextActive },
  })
  saveStore(store)
  return structuredClone(store.adminUsers[idx])
}

// ============================================================================
// MODULE K: REPORTS & ANALYTICS
// ============================================================================

export function getMockAdminReportSummary(filters = {}) {
  const store = loadStore()
  const activeRole = getMockAdminPreviewRole()
  const scopedDeptId = getScopedDepartmentId(store)

  const targetDeptId =
    activeRole === 'DEPARTMENT_ADMIN' ? scopedDeptId : filters.departmentId || null

  const depts = store.departments.filter((d) => !targetDeptId || d.id === targetDeptId)
  const students = store.students.filter((s) => !targetDeptId || s.departmentId === targetDeptId)
  const faculty = store.faculty.filter((f) => !targetDeptId || f.departmentId === targetDeptId)
  const classes = store.classes.filter((c) => !targetDeptId || c.departmentId === targetDeptId)
  const subjects = store.subjects.filter((s) => !targetDeptId || s.departmentId === targetDeptId)
  const allocations = store.facultyAllocations.filter(
    (a) => !targetDeptId || a.departmentId === targetDeptId
  )
  const attendance = (store.adminAttendanceRecords || []).filter(
    (r) => !targetDeptId || r.departmentId === targetDeptId
  )

  const present = attendance.filter((r) => r.status === 'PRESENT').length
  const absent = attendance.filter((r) => r.status === 'ABSENT').length
  const exempt = attendance.filter((r) => r.status === 'EXEMPT').length
  const eligible = present + absent
  const attendancePct = eligible > 0 ? Number(((present / eligible) * 100).toFixed(1)) : null

  return {
    totalDepartments: depts.length,
    totalStudents: students.length,
    activeStudents: students.filter((s) => s.isActive).length,
    totalFaculty: faculty.length,
    activeFaculty: faculty.filter((f) => f.isActive).length,
    activeClasses: classes.filter((c) => c.isActive).length,
    activeSubjects: subjects.filter((s) => s.isActive).length,
    activeAllocations: allocations.filter((a) => a.isActive).length,
    attendanceOverview: {
      totalRecords: attendance.length,
      present,
      absent,
      exempt,
      percentage: attendancePct,
    },
  }
}

export function getMockAdminReportData(filters = {}) {
  const store = loadStore()
  const activeRole = getMockAdminPreviewRole()
  const scopedDeptId = getScopedDepartmentId(store)

  if (
    activeRole === 'DEPARTMENT_ADMIN' &&
    filters.departmentId &&
    filters.departmentId !== scopedDeptId
  ) {
    throw new Error('Department Admin cannot query reports for other departments.')
  }

  const targetDeptId =
    activeRole === 'DEPARTMENT_ADMIN' ? scopedDeptId : filters.departmentId || null

  const matchCommon = (item) => {
    if (targetDeptId && item.departmentId !== targetDeptId) return false
    if (filters.sessionId && item.sessionId && item.sessionId !== filters.sessionId) return false
    if (filters.branchId && item.branchId && item.branchId !== filters.branchId) return false
    if (filters.classId && item.classId && item.classId !== filters.classId) return false
    if (filters.semester && item.semester && String(item.semester) !== String(filters.semester)) {
      return false
    }
    return true
  }

  return structuredClone({
    summary: getMockAdminReportSummary({ departmentId: targetDeptId }),
    departments: store.departments.filter((d) => !targetDeptId || d.id === targetDeptId),
    students: store.students.filter(matchCommon),
    faculty: store.faculty.filter((f) => !targetDeptId || f.departmentId === targetDeptId),
    classes: store.classes.filter(matchCommon),
    subjects: store.subjects.filter(matchCommon),
    allocations: store.facultyAllocations.filter(matchCommon),
    attendanceRecords: (store.adminAttendanceRecords || []).filter(matchCommon),
    attendanceCorrections: (store.attendanceCorrections || []).filter(
      (c) => !targetDeptId || c.departmentId === targetDeptId
    ),
  })
}

// ============================================================================
// MODULE L: AUDIT LOGS (SUPER ADMIN ONLY, APPEND-ONLY)
// ============================================================================

export function getMockAdminAuditLogs(filters = {}) {
  assertSuperAdmin('view audit logs')
  const store = loadStore()
  const q = String(filters.search || '')
    .trim()
    .toLowerCase()

  const list = (store.adminAuditLogs || []).filter((log) => {
    if (filters.action && log.action !== filters.action) return false
    if (filters.entityType && log.entityType !== filters.entityType) return false
    if (filters.departmentId && log.departmentId !== filters.departmentId) return false
    if (filters.actorRole && log.actorRole !== filters.actorRole) return false
    if (filters.dateFrom && log.timestamp.slice(0, 10) < filters.dateFrom) return false
    if (filters.dateTo && log.timestamp.slice(0, 10) > filters.dateTo) return false
    if (q) {
      const hay = [log.actorName, log.entityLabel, log.description, log.action, log.entityType]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  if (filters.sortOrder === 'oldest') {
    return structuredClone([...list].reverse())
  }
  return structuredClone(list)
}

export function getMockAdminAuditLogById(id) {
  assertSuperAdmin('view audit log detail')
  const store = loadStore()
  const log = (store.adminAuditLogs || []).find((l) => l.id === id)
  if (!log) throw new Error('Audit log entry not found.')
  return structuredClone(log)
}
