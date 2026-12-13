import { FileBarChart2 } from 'lucide-react'
import AdminModulePlaceholder from '../components/AdminModulePlaceholder'

export default function AdminReportsPage() {
  return (
    <AdminModulePlaceholder
      title="Reports & Analytics"
      description="Generate enrollment, attendance, faculty workload, timetable, and assignment reports with Excel export."
      icon={FileBarChart2}
    />
  )
}
