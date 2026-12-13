const STORAGE_KEY = 'abes-erp-admin-mock-v1'
const ROLE_STORAGE_KEY = 'abes-erp-admin-preview-role'
const CURRENT_SCHEMA_VERSION = 2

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
  academicSessions: [],
  classes: [],
  groups: [],
  subjects: [],
  faculty: [],
  students: [],
  studentEnrollments: [],
  facultyAllocations: [],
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

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    isDemoData: true,
    activeSession: rawStore.activeSession || defaults.activeSession,
    identities: rawStore.identities || defaults.identities,
    departments: migratedDepartments,
    branches: migratedBranches,
    academicSessions: Array.isArray(rawStore.academicSessions) ? rawStore.academicSessions : [],
    classes: Array.isArray(rawStore.classes) ? rawStore.classes : [],
    groups: Array.isArray(rawStore.groups) ? rawStore.groups : [],
    subjects: Array.isArray(rawStore.subjects) ? rawStore.subjects : [],
    faculty: Array.isArray(rawStore.faculty) ? rawStore.faculty : [],
    students: Array.isArray(rawStore.students) ? rawStore.students : [],
    studentEnrollments: Array.isArray(rawStore.studentEnrollments)
      ? rawStore.studentEnrollments
      : [],
    facultyAllocations: Array.isArray(rawStore.facultyAllocations)
      ? rawStore.facultyAllocations
      : [],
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

  const scopedDepartments =
    activeRole === 'DEPARTMENT_ADMIN'
      ? store.departments.filter((d) => d.code === identity.departmentCode)
      : store.departments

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

  store.departments[idx] = {
    ...store.departments[idx],
    isActive: Boolean(isActive),
    updatedAt: new Date().toISOString(),
  }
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
