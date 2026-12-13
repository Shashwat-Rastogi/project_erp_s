import { Users } from 'lucide-react'
import AdminModulePlaceholder from '../components/AdminModulePlaceholder'

export default function StudentManagementPage() {
  return (
    <AdminModulePlaceholder
      title="Student Management"
      description="Register students, manage academic hierarchy placement, transfers, and account status."
      icon={Users}
    />
  )
}
