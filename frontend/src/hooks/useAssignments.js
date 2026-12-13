import { useCallback, useEffect, useState } from 'react'
import {
  createFacultyAssignment,
  deleteFacultyAssignment,
  downloadAssignmentBinaryFile,
  evaluateStudentSubmission,
  getFacultyAssignmentsData,
  getStudentAssignmentsList,
  publishAssignmentEvaluations,
  submitStudentAssignment,
  updateFacultyAssignment,
} from '../services/assignmentService'

export function useFacultyAssignments() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    const result = await getFacultyAssignmentsData()
    setData(result)
    setError('')
  }, [])

  useEffect(() => {
    let active = true
    getFacultyAssignmentsData()
      .then((result) => {
        if (active) {
          setData(result)
          setError('')
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) {
          setError('Unable to load assignments.')
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [])

  const createAssignment = useCallback(
    async (payload, validatedFile) => {
      const created = await createFacultyAssignment(payload, validatedFile)
      await refresh()
      return created
    },
    [refresh]
  )

  const updateAssignment = useCallback(
    async (assignmentId, updates, validatedFile) => {
      const updated = await updateFacultyAssignment(assignmentId, updates, validatedFile)
      await refresh()
      return updated
    },
    [refresh]
  )

  const deleteAssignment = useCallback(
    async (assignmentId) => {
      const res = await deleteFacultyAssignment(assignmentId)
      await refresh()
      return res
    },
    [refresh]
  )

  const evaluateSubmission = useCallback(
    async (payload) => {
      const res = await evaluateStudentSubmission(payload)
      await refresh()
      return res
    },
    [refresh]
  )

  const togglePublishEvaluations = useCallback(
    async (assignmentId, publish) => {
      const res = await publishAssignmentEvaluations(assignmentId, publish)
      await refresh()
      return res
    },
    [refresh]
  )

  return {
    data,
    loading,
    error,
    refresh,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    evaluateSubmission,
    togglePublishEvaluations,
    downloadFile: downloadAssignmentBinaryFile,
  }
}

export function useStudentAssignments(studentIdentity) {
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const rollNumber = studentIdentity?.studentRollNumber || ''
  const section = studentIdentity?.section || ''
  const subjectKey = (studentIdentity?.subjectCodes || []).join(',')

  const refresh = useCallback(async () => {
    if (!rollNumber) return
    const list = await getStudentAssignmentsList({
      studentRollNumber: rollNumber,
      section,
      subjectCodes: subjectKey ? subjectKey.split(',') : [],
    })
    setAssignments(list)
    setError('')
  }, [rollNumber, section, subjectKey])

  useEffect(() => {
    if (!rollNumber) return
    let active = true
    getStudentAssignmentsList({
      studentRollNumber: rollNumber,
      section,
      subjectCodes: subjectKey ? subjectKey.split(',') : [],
    })
      .then((list) => {
        if (active) {
          setAssignments(list)
          setError('')
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) {
          setError('Unable to load assignments.')
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [rollNumber, section, subjectKey])

  const submitAssignment = useCallback(
    async (payload) => {
      const res = await submitStudentAssignment(payload)
      await refresh()
      return res
    },
    [refresh]
  )

  return {
    assignments,
    loading,
    error,
    refresh,
    submitAssignment,
    downloadFile: downloadAssignmentBinaryFile,
  }
}
