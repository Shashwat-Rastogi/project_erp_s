import { useCallback, useEffect, useState } from 'react'
import {
  createBranch,
  createDepartment,
  getAdminDashboardData,
  getBranches,
  getDepartments,
  getDevAdminPreviewRole,
  setBranchStatus,
  setDepartmentStatus,
  setDevAdminPreviewRole,
  updateBranch,
  updateDepartment,
} from '../services/adminService'

const ROLE_EVENT = 'abes-admin-preview-role-change'
const DATA_EVENT = 'abes-admin-store-change'

export function useAdminData() {
  const [data, setData] = useState(null)
  const [departments, setDepartments] = useState([])
  const [branches, setBranches] = useState([])
  const [previewRole, setPreviewRoleState] = useState('SUPER_ADMIN')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAll = useCallback(async (roleOverride) => {
    const resolvedRole =
      roleOverride || (import.meta.env.DEV ? await getDevAdminPreviewRole() : null)
    const [dashboard, deptList, branchList] = await Promise.all([
      getAdminDashboardData(resolvedRole),
      getDepartments(),
      getBranches(),
    ])
    return { resolvedRole, dashboard, deptList, branchList }
  }, [])

  const refresh = useCallback(
    async (roleOverride) => {
      try {
        const { resolvedRole, dashboard, deptList, branchList } = await fetchAll(roleOverride)
        if (resolvedRole) setPreviewRoleState(resolvedRole)
        setData(dashboard)
        setDepartments(deptList)
        setBranches(branchList)
        setError('')
      } catch (err) {
        setError(err?.message || 'Unable to load admin portal data.')
      } finally {
        setLoading(false)
      }
    },
    [fetchAll]
  )

  useEffect(() => {
    let active = true
    fetchAll()
      .then(({ resolvedRole, dashboard, deptList, branchList }) => {
        if (!active) return
        if (resolvedRole) setPreviewRoleState(resolvedRole)
        setData(dashboard)
        setDepartments(deptList)
        setBranches(branchList)
        setError('')
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Unable to load admin portal data.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [fetchAll])

  useEffect(() => {
    const handleRoleChange = (event) => {
      refresh(event.detail?.role)
    }
    const handleDataChange = () => {
      refresh()
    }
    window.addEventListener(ROLE_EVENT, handleRoleChange)
    window.addEventListener(DATA_EVENT, handleDataChange)
    return () => {
      window.removeEventListener(ROLE_EVENT, handleRoleChange)
      window.removeEventListener(DATA_EVENT, handleDataChange)
    }
  }, [refresh])

  const notifyDataChange = () => {
    window.dispatchEvent(new CustomEvent(DATA_EVENT))
  }

  const switchPreviewRole = useCallback(async (nextRole) => {
    if (!import.meta.env.DEV) return
    const saved = await setDevAdminPreviewRole(nextRole)
    setPreviewRoleState(saved)
    window.dispatchEvent(new CustomEvent(ROLE_EVENT, { detail: { role: saved } }))
  }, [])

  const handleCreateDepartment = useCallback(async (payload) => {
    const created = await createDepartment(payload)
    notifyDataChange()
    return created
  }, [])

  const handleUpdateDepartment = useCallback(async (id, payload) => {
    const updated = await updateDepartment(id, payload)
    notifyDataChange()
    return updated
  }, [])

  const handleSetDepartmentStatus = useCallback(async (id, isActive) => {
    const updated = await setDepartmentStatus(id, isActive)
    notifyDataChange()
    return updated
  }, [])

  const handleCreateBranch = useCallback(async (payload) => {
    const created = await createBranch(payload)
    notifyDataChange()
    return created
  }, [])

  const handleUpdateBranch = useCallback(async (id, payload) => {
    const updated = await updateBranch(id, payload)
    notifyDataChange()
    return updated
  }, [])

  const handleSetBranchStatus = useCallback(async (id, isActive) => {
    const updated = await setBranchStatus(id, isActive)
    notifyDataChange()
    return updated
  }, [])

  return {
    data,
    departments,
    branches,
    previewRole,
    switchPreviewRole,
    loading,
    error,
    refresh,
    createDepartment: handleCreateDepartment,
    updateDepartment: handleUpdateDepartment,
    setDepartmentStatus: handleSetDepartmentStatus,
    createBranch: handleCreateBranch,
    updateBranch: handleUpdateBranch,
    setBranchStatus: handleSetBranchStatus,
  }
}
