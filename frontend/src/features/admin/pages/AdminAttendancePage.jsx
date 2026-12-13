import { ClipboardCheck } from 'lucide-react'
import AdminModulePlaceholder from '../components/AdminModulePlaceholder'

export default function AdminAttendancePage() {
  return (
    <AdminModulePlaceholder
      title="Attendance Management"
      description="View session-wise and student-wise P/A/E attendance, perform audited corrections, and export Excel."
      icon={ClipboardCheck}
    />
  )
}
