import apiClient from './apiClient'

const MOCK_STORE_PATH = '/src/data/mock/adminMockStore.js'

async function loadMockStore() {
  if (!import.meta.env.DEV) return null
  return import(/* @vite-ignore */ MOCK_STORE_PATH)
}

export async function getAdminDashboardData(previewRole) {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    if (mockStore?.getMockAdminDashboard) {
      return mockStore.getMockAdminDashboard(previewRole)
    }
  }

  const response = await apiClient.get('/admin/dashboard')
  return response.data
}

export async function getDevAdminPreviewRole() {
  if (!import.meta.env.DEV) return null
  const mockStore = await loadMockStore()
  return mockStore?.getMockAdminPreviewRole?.() || 'SUPER_ADMIN'
}

export async function setDevAdminPreviewRole(role) {
  if (!import.meta.env.DEV) return null
  const mockStore = await loadMockStore()
  return mockStore?.setMockAdminPreviewRole?.(role) || 'SUPER_ADMIN'
}

export async function getDepartments() {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    return mockStore.getMockDepartments()
  }
  const response = await apiClient.get('/admin/departments')
  return response.data
}

export async function getDepartmentById(id) {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    return mockStore.getMockDepartmentById(id)
  }
  const response = await apiClient.get(`/admin/departments/${id}`)
  return response.data
}

export async function createDepartment(data) {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    return mockStore.createMockDepartment(data)
  }
  const response = await apiClient.post('/admin/departments', data)
  return response.data
}

export async function updateDepartment(id, data) {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    return mockStore.updateMockDepartment(id, data)
  }
  const response = await apiClient.patch(`/admin/departments/${id}`, data)
  return response.data
}

export async function setDepartmentStatus(id, isActive) {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    return mockStore.setMockDepartmentStatus(id, isActive)
  }
  const response = await apiClient.patch(`/admin/departments/${id}/status`, { isActive })
  return response.data
}

export async function getBranches(departmentId) {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    return mockStore.getMockBranches(departmentId)
  }
  const response = await apiClient.get('/admin/branches', {
    params: departmentId ? { departmentId } : undefined,
  })
  return response.data
}

export async function createBranch(data) {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    return mockStore.createMockBranch(data)
  }
  const response = await apiClient.post('/admin/branches', data)
  return response.data
}

export async function updateBranch(id, data) {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    return mockStore.updateMockBranch(id, data)
  }
  const response = await apiClient.patch(`/admin/branches/${id}`, data)
  return response.data
}

export async function setBranchStatus(id, isActive) {
  if (import.meta.env.DEV) {
    const mockStore = await loadMockStore()
    return mockStore.setMockBranchStatus(id, isActive)
  }
  const response = await apiClient.patch(`/admin/branches/${id}/status`, { isActive })
  return response.data
}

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
