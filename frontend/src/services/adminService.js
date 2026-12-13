import apiClient from './apiClient'

export async function getAuditLogsRequest(limit = 50) {
  const response = await apiClient.get('/admin/audit-logs', {
    params: { limit },
  })
  return response.data?.logs || []
}

export async function createUserRequest(payload) {
  const response = await apiClient.post('/admin/users', payload)
  return response.data
}

export async function assignFacultyRequest(payload) {
  const response = await apiClient.post('/admin/faculty-assignments', payload)
  return response.data
}

export async function upsertTimetableRequest(payload) {
  const response = await apiClient.put('/admin/timetable', payload)
  return response.data
}
