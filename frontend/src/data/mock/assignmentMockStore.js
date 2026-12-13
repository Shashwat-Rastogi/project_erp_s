import { getMockFacultyDashboard } from './facultyMockStore'

const STORAGE_KEY = 'abes-erp-assignments-mock-v1'

function computeGrade(obtained, max) {
  if (obtained === null || obtained === undefined || !max) return null
  const pct = (obtained / max) * 100
  if (pct >= 90) return 'A+'
  if (pct >= 80) return 'A'
  if (pct >= 70) return 'B+'
  if (pct >= 60) return 'B'
  if (pct >= 50) return 'C'
  if (pct >= 40) return 'D'
  return 'F'
}

function buildInitialAssignmentStore() {
  const facultyData = getMockFacultyDashboard()
  const facultyName = facultyData.profile?.fullName || 'Dr. Aarav Sharma'
  const now = Date.now()
  const plusDays = (d) => new Date(now + d * 86400000).toISOString()
  const minusDays = (d) => new Date(now - d * 86400000).toISOString()

  const assignments = [
    {
      id: 'asgn-cse24-25cs301-1',
      title: 'Inheritance & Polymorphism Design Lab',
      description: 'Implement a multi-level class hierarchy demonstrating runtime polymorphism.',
      instructions:
        'Submit a single PDF or DOCX containing UML class diagram, source code, and sample output.',
      section: 'CSE-24',
      group: 'All',
      subjectCode: '25CS301',
      subjectName: 'Object Oriented Programming Paradigm',
      facultyName,
      deadline: plusDays(5),
      maxMarks: 20,
      status: 'published',
      allowResubmission: true,
      allowLateSubmission: true,
      attachment: null,
      createdAt: minusDays(4),
      updatedAt: minusDays(4),
      publishedAt: minusDays(4),
    },
    {
      id: 'asgn-cse24-25cs351-1',
      title: 'Exception Handling & File Streams',
      description: 'Build custom exception classes and file I/O logger for student records.',
      instructions:
        'Include test cases for checked and unchecked exceptions in PDF or DOCX format.',
      section: 'CSE-24',
      group: 'G2',
      subjectCode: '25CS351',
      subjectName: 'Object Oriented Programming Paradigm Lab',
      facultyName,
      deadline: minusDays(1),
      maxMarks: 15,
      status: 'published',
      allowResubmission: false,
      allowLateSubmission: true,
      attachment: null,
      createdAt: minusDays(7),
      updatedAt: minusDays(7),
      publishedAt: minusDays(7),
    },
    {
      id: 'asgn-cse22-25cs301-1',
      title: 'Operator Overloading & Templates',
      description: 'Create generic matrix class using templates and overloaded operators.',
      instructions: 'Upload documented report in PDF or DOCX.',
      section: 'CSE-22',
      group: 'All',
      subjectCode: '25CS301',
      subjectName: 'Object Oriented Programming Paradigm',
      facultyName,
      deadline: plusDays(3),
      maxMarks: 20,
      status: 'draft',
      allowResubmission: true,
      allowLateSubmission: true,
      attachment: null,
      createdAt: minusDays(1),
      updatedAt: minusDays(1),
      publishedAt: null,
    },
  ]

  const submissions = [
    {
      id: 'sub-asgn1-2025B01019001',
      assignmentId: 'asgn-cse24-25cs301-1',
      studentRollNumber: '2025B01019001',
      studentName: 'Ananya Verma',
      section: 'CSE-24',
      subjectCode: '25CS301',
      status: 'evaluated',
      submittedAt: minusDays(2),
      isLate: false,
      attemptCount: 1,
      file: null,
      evaluation: {
        obtainedMarks: 18,
        maxMarks: 20,
        grade: 'A+',
        feedback: 'Clean UML diagram and solid runtime polymorphism examples.',
        evaluationPublished: true,
        evaluatedAt: minusDays(1),
      },
    },
    {
      id: 'sub-asgn1-2025B01019002',
      assignmentId: 'asgn-cse24-25cs301-1',
      studentRollNumber: '2025B01019002',
      studentName: 'Rohan Gupta',
      section: 'CSE-24',
      subjectCode: '25CS301',
      status: 'submitted',
      submittedAt: minusDays(1),
      isLate: false,
      attemptCount: 1,
      file: null,
      evaluation: {
        obtainedMarks: 15,
        maxMarks: 20,
        grade: 'B+',
        feedback: 'Draft evaluation — awaiting publication.',
        evaluationPublished: false,
        evaluatedAt: minusDays(0),
      },
    },
  ]

  return { assignments, submissions }
}

let inMemoryStore = null

function loadStore() {
  if (inMemoryStore) return inMemoryStore
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (raw) {
      inMemoryStore = JSON.parse(raw)
      return inMemoryStore
    }
  } catch {
    // Ignore sessionStorage errors
  }
  inMemoryStore = buildInitialAssignmentStore()
  saveStore(inMemoryStore)
  return inMemoryStore
}

function saveStore(nextStore) {
  inMemoryStore = nextStore
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore))
  } catch {
    // Ignore sessionStorage errors
  }
}

export function getMockFacultyAssignmentsData() {
  const facultyData = getMockFacultyDashboard()
  const store = structuredClone(loadStore())
  return {
    profile: facultyData.profile,
    facultyAssignments: facultyData.assignments ?? [],
    rosters: facultyData.rosters ?? {},
    assignments: store.assignments,
    submissions: store.submissions,
  }
}

export function createMockAssignment(payload) {
  const store = structuredClone(loadStore())
  const nowIso = new Date().toISOString()
  const status = payload.status === 'published' ? 'published' : 'draft'
  const newAssignment = {
    id: `asgn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: payload.title.trim(),
    description: (payload.description || '').trim(),
    instructions: (payload.instructions || '').trim(),
    section: payload.section,
    group: payload.group || 'All',
    subjectCode: payload.subjectCode,
    subjectName: payload.subjectName,
    facultyName: payload.facultyName,
    deadline: payload.deadline,
    maxMarks: Number(payload.maxMarks),
    status,
    allowResubmission: Boolean(payload.allowResubmission),
    allowLateSubmission: payload.allowLateSubmission !== false,
    attachment: payload.attachment || null,
    createdAt: nowIso,
    updatedAt: nowIso,
    publishedAt: status === 'published' ? nowIso : null,
  }

  store.assignments.unshift(newAssignment)
  saveStore(store)
  return structuredClone(newAssignment)
}

export function updateMockAssignment(assignmentId, updates) {
  const store = structuredClone(loadStore())
  const idx = store.assignments.findIndex((a) => a.id === assignmentId)
  if (idx === -1) throw new Error('Assignment not found.')

  const existing = store.assignments[idx]
  const hasSubmissions = store.submissions.some(
    (s) => s.assignmentId === assignmentId && s.submittedAt !== null
  )

  if (existing.status === 'published' && hasSubmissions) {
    if (
      (updates.section && updates.section !== existing.section) ||
      (updates.subjectCode && updates.subjectCode !== existing.subjectCode)
    ) {
      throw new Error(
        'Cannot change class or subject of a published assignment that already has submissions.'
      )
    }
    if (updates.maxMarks !== undefined && Number(updates.maxMarks) < existing.maxMarks) {
      throw new Error(
        'Cannot reduce maximum marks below the current value after students have submitted.'
      )
    }
    if (updates.status === 'draft') {
      throw new Error('Cannot revert a published assignment with submissions back to draft.')
    }
  }

  const nowIso = new Date().toISOString()
  const nextStatus = updates.status === 'published' ? 'published' : existing.status
  store.assignments[idx] = {
    ...existing,
    ...updates,
    title: (updates.title ?? existing.title).trim(),
    description: (updates.description ?? existing.description).trim(),
    instructions: (updates.instructions ?? existing.instructions).trim(),
    maxMarks: updates.maxMarks !== undefined ? Number(updates.maxMarks) : existing.maxMarks,
    status: nextStatus,
    updatedAt: nowIso,
    publishedAt:
      nextStatus === 'published' && !existing.publishedAt ? nowIso : existing.publishedAt,
  }

  saveStore(store)
  return structuredClone(store.assignments[idx])
}

export function deleteMockAssignment(assignmentId) {
  const store = structuredClone(loadStore())
  const existing = store.assignments.find((a) => a.id === assignmentId)
  if (!existing) throw new Error('Assignment not found.')

  const submissionCount = store.submissions.filter(
    (s) => s.assignmentId === assignmentId && s.submittedAt !== null
  ).length
  if (existing.status === 'published' && submissionCount > 0) {
    throw new Error(
      `Cannot delete "${existing.title}" because ${submissionCount} student submission(s) already exist.`
    )
  }

  const removedFileIds = [
    existing.attachment?.fileId,
    ...store.submissions.filter((s) => s.assignmentId === assignmentId).map((s) => s.file?.fileId),
  ].filter(Boolean)

  store.assignments = store.assignments.filter((a) => a.id !== assignmentId)
  store.submissions = store.submissions.filter((s) => s.assignmentId !== assignmentId)
  saveStore(store)
  return { deletedId: assignmentId, removedFileIds }
}

export function evaluateMockSubmission({
  assignmentId,
  studentRollNumber,
  studentName,
  obtainedMarks,
  feedback,
  publishEvaluation,
}) {
  const store = structuredClone(loadStore())
  const assignment = store.assignments.find((a) => a.id === assignmentId)
  if (!assignment) throw new Error('Assignment not found.')
  if (assignment.evaluationsLocked) {
    throw new Error('Evaluations for this assignment have already been published and are final.')
  }

  const numericMarks = Number(obtainedMarks)
  if (!Number.isFinite(numericMarks) || numericMarks < 0 || numericMarks > assignment.maxMarks) {
    throw new Error(`Obtained marks must be between 0 and ${assignment.maxMarks}.`)
  }

  let submission = store.submissions.find(
    (s) => s.assignmentId === assignmentId && s.studentRollNumber === studentRollNumber
  )

  const nowIso = new Date().toISOString()
  const grade = computeGrade(numericMarks, assignment.maxMarks)

  if (!submission) {
    submission = {
      id: `sub-${assignmentId}-${studentRollNumber}`,
      assignmentId,
      studentRollNumber,
      studentName,
      section: assignment.section,
      subjectCode: assignment.subjectCode,
      status: 'evaluated',
      submittedAt: null,
      isLate: false,
      attemptCount: 0,
      file: null,
      evaluation: {
        obtainedMarks: numericMarks,
        maxMarks: assignment.maxMarks,
        grade,
        feedback: (feedback || '').trim(),
        evaluationPublished: Boolean(publishEvaluation),
        evaluatedAt: nowIso,
      },
    }
    store.submissions.push(submission)
  } else {
    submission.status = 'evaluated'
    submission.evaluation = {
      obtainedMarks: numericMarks,
      maxMarks: assignment.maxMarks,
      grade,
      feedback: (feedback || '').trim(),
      evaluationPublished: Boolean(publishEvaluation),
      evaluatedAt: nowIso,
    }
  }

  saveStore(store)
  return structuredClone(submission)
}

export function togglePublishMockEvaluations(assignmentId, publish) {
  const store = structuredClone(loadStore())
  const assignment = store.assignments.find((a) => a.id === assignmentId)
  if (!assignment) throw new Error('Assignment not found.')
  if (assignment.evaluationsLocked) {
    throw new Error('Evaluations for this assignment have already been published and are final.')
  }

  if (publish) {
    assignment.evaluationsLocked = true
    assignment.evaluationsPublishedAt = new Date().toISOString()
  }

  store.submissions.forEach((sub) => {
    if (
      sub.assignmentId === assignmentId &&
      sub.evaluation &&
      sub.evaluation.obtainedMarks !== null
    ) {
      sub.evaluation.evaluationPublished = Boolean(publish)
    }
  })
  saveStore(store)
  return true
}

/**
 * Strict student-scoped view:
 * - Only published assignments matching student's section and enrolled subjectCodes.
 * - Only that specific student's own submission.
 * - Unpublished evaluations are stripped completely before returning.
 */
export function getMockStudentAssignments({ studentRollNumber, section, subjectCodes = [] }) {
  const store = structuredClone(loadStore())
  const allowedSubjects = new Set(subjectCodes)

  const visibleAssignments = store.assignments.filter((asgn) => {
    if (asgn.status !== 'published') return false
    const matchesSection = !section || asgn.section === section || section === 'CSE-XX'
    const matchesSubject = allowedSubjects.size === 0 || allowedSubjects.has(asgn.subjectCode)
    return matchesSection && matchesSubject
  })

  return visibleAssignments.map((asgn) => {
    const ownSub = store.submissions.find(
      (s) => s.assignmentId === asgn.id && s.studentRollNumber === studentRollNumber
    )

    let sanitizedSubmission = null
    if (ownSub) {
      const isEvalPublished = Boolean(ownSub.evaluation?.evaluationPublished)
      sanitizedSubmission = {
        id: ownSub.id,
        assignmentId: ownSub.assignmentId,
        status: isEvalPublished
          ? 'evaluated'
          : ownSub.isLate
            ? 'late'
            : ownSub.submittedAt
              ? 'submitted'
              : 'pending',
        submittedAt: ownSub.submittedAt,
        isLate: ownSub.isLate,
        attemptCount: ownSub.attemptCount,
        file: ownSub.file,
        evaluation: isEvalPublished
          ? ownSub.evaluation
          : {
              obtainedMarks: null,
              maxMarks: asgn.maxMarks,
              grade: null,
              feedback: '',
              evaluationPublished: false,
              evaluatedAt: null,
            },
      }
    }

    return {
      ...asgn,
      mySubmission: sanitizedSubmission,
    }
  })
}

export function submitMockStudentAssignment({
  assignmentId,
  studentRollNumber,
  studentName,
  section,
  fileMeta,
}) {
  const store = structuredClone(loadStore())
  const assignment = store.assignments.find((a) => a.id === assignmentId)
  if (!assignment || assignment.status !== 'published') {
    throw new Error('Assignment is not available for submission.')
  }

  const existingIdx = store.submissions.findIndex(
    (s) => s.assignmentId === assignmentId && s.studentRollNumber === studentRollNumber
  )
  const existing = existingIdx !== -1 ? store.submissions[existingIdx] : null

  if (existing && existing.submittedAt && !assignment.allowResubmission) {
    throw new Error('Resubmission is disabled for this assignment.')
  }
  if (existing?.evaluation?.evaluationPublished) {
    throw new Error('Cannot resubmit after evaluation has been published.')
  }

  const nowIso = new Date().toISOString()
  const isLate = new Date(nowIso).getTime() > new Date(assignment.deadline).getTime()
  if (isLate && !assignment.allowLateSubmission) {
    throw new Error('Late submissions are not allowed for this assignment.')
  }

  const previousFileId = existing?.file?.fileId || null
  const nextSub = {
    id: existing?.id || `sub-${assignmentId}-${studentRollNumber}`,
    assignmentId,
    studentRollNumber,
    studentName,
    section: section || assignment.section,
    subjectCode: assignment.subjectCode,
    status: isLate ? 'late' : 'submitted',
    submittedAt: nowIso,
    isLate,
    attemptCount: (existing?.attemptCount || 0) + 1,
    file: fileMeta,
    evaluation: existing?.evaluation || {
      obtainedMarks: null,
      maxMarks: assignment.maxMarks,
      grade: null,
      feedback: '',
      evaluationPublished: false,
      evaluatedAt: null,
    },
  }

  if (existingIdx !== -1) {
    store.submissions[existingIdx] = nextSub
  } else {
    store.submissions.push(nextSub)
  }

  saveStore(store)
  return { submission: structuredClone(nextSub), previousFileId }
}

export function getAllReferencedAssignmentFileIds() {
  const store = loadStore()
  const ids = new Set()
  store.assignments.forEach((asgn) => {
    if (asgn.attachment?.fileId) ids.add(asgn.attachment.fileId)
  })
  store.submissions.forEach((sub) => {
    if (sub.file?.fileId) ids.add(sub.file.fileId)
  })
  return [...ids]
}

export function resetMockAssignmentsStore() {
  inMemoryStore = buildInitialAssignmentStore()
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore
  }
  return structuredClone(inMemoryStore)
}
