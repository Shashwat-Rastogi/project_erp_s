import { UserCheck } from 'lucide-react'
import AdminModulePlaceholder from '../components/AdminModulePlaceholder'

export default function FacultyManagementPage() {
  return (
    <AdminModulePlaceholder
      title="Faculty Management"
      description="Register faculty members, assign departments, manage designations, and track teaching workload."
      icon={UserCheck}
    />
  )
}
