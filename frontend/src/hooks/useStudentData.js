import { useEffect, useState } from 'react'
import { getStudentDashboardData } from '../services/studentService'

export function useStudentData() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    getStudentDashboardData()
      .then((result) => {
        if (active) {
          setData(result)
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  return { data, loading }
}
