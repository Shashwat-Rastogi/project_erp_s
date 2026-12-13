import { UserCog } from 'lucide-react'
import AdminModulePlaceholder from '../components/AdminModulePlaceholder'

export default function FacultyAllocationPage() {
  return (
    <AdminModulePlaceholder
      title="Faculty Allocation"
      description="Assign faculty to subjects, classes, sections, and lab groups with workload validation."
      icon={UserCog}
    />
  )
}
