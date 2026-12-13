import { CalendarClock } from 'lucide-react'
import AdminModulePlaceholder from '../components/AdminModulePlaceholder'

export default function TimetableManagementPage() {
  return (
    <AdminModulePlaceholder
      title="Central Timetable Management"
      description="Weekly timetable builder, conflict validation, draft/publish workflow, and version history."
      icon={CalendarClock}
      viewOnlyForDeptAdmin
      deptViewOnlyNote="Department Admin has read-only access to view department schedules. Only Super Admin can create, edit, or publish the central timetable."
      superAdminCapabilityNote="Super Admin exclusively creates, validates conflicts, saves drafts, and publishes the central timetable across departments."
    />
  )
}
