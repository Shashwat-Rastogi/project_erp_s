import { Shield } from 'lucide-react'
import AdminModulePlaceholder from '../components/AdminModulePlaceholder'

export default function UserManagementPage() {
  return (
    <AdminModulePlaceholder
      title="Users & Access Management"
      description="Manage user accounts, assign administrative roles, handle password resets, and track access changes."
      icon={Shield}
      superAdminCapabilityNote="Super Admin alone can grant or revoke Super Admin and Department Admin privileges."
    />
  )
}
