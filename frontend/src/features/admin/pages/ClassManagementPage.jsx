import { Layers } from 'lucide-react'
import AdminModulePlaceholder from '../components/AdminModulePlaceholder'

export default function ClassManagementPage() {
  return (
    <AdminModulePlaceholder
      title="Classes & Sections"
      description="Manage academic sessions, year/semester offerings, sections, G1/G2 groups, and enrollments."
      icon={Layers}
    />
  )
}
