import { Calendar } from 'lucide-react'
import AdminModulePlaceholder from '../components/AdminModulePlaceholder'

export default function AdminCalendarPage() {
  return (
    <AdminModulePlaceholder
      title="Academic Calendar"
      description="College-wide academic session dates, holidays, examinations, and official events."
      icon={Calendar}
      viewOnlyForDeptAdmin
      deptViewOnlyNote="Academic Calendar is controlled exclusively by Super Admin. Department Admin has view-only access to the college calendar."
      superAdminCapabilityNote="Super Admin creates, edits, and publishes college-wide academic calendar events while preserving historical calendars."
    />
  )
}
