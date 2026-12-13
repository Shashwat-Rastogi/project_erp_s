import { BookOpen } from 'lucide-react'
import AdminModulePlaceholder from '../components/AdminModulePlaceholder'

export default function SubjectManagementPage() {
  return (
    <AdminModulePlaceholder
      title="Subject Management"
      description="Configure subject codes, titles, credits, maximum marks, and semester/section availability."
      icon={BookOpen}
    />
  )
}
