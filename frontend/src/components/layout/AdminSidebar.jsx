import {
  BookOpen,
  Building2,
  Calendar,
  CalendarClock,
  ClipboardCheck,
  FileBarChart2,
  History,
  Layers,
  LayoutDashboard,
  Shield,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react'
import PortalSidebar from './PortalSidebar'

const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true, superAdminOnly: false },
  { label: 'Students', to: '/admin/students', icon: Users, end: false, superAdminOnly: false },
  { label: 'Faculty', to: '/admin/faculty', icon: UserCheck, end: false, superAdminOnly: false },
  {
    label: 'Departments',
    to: '/admin/departments',
    icon: Building2,
    end: false,
    superAdminOnly: false,
  },
  {
    label: 'Classes & Sections',
    to: '/admin/classes',
    icon: Layers,
    end: false,
    superAdminOnly: false,
  },
  { label: 'Subjects', to: '/admin/subjects', icon: BookOpen, end: false, superAdminOnly: false },
  {
    label: 'Faculty Allocation',
    to: '/admin/allocations',
    icon: UserCog,
    end: false,
    superAdminOnly: false,
  },
  {
    label: 'Timetable',
    to: '/admin/timetable',
    icon: CalendarClock,
    end: false,
    superAdminOnly: false,
  },
  {
    label: 'Attendance',
    to: '/admin/attendance',
    icon: ClipboardCheck,
    end: false,
    superAdminOnly: false,
  },
  {
    label: 'Academic Calendar',
    to: '/admin/calendar',
    icon: Calendar,
    end: false,
    superAdminOnly: false,
  },
  {
    label: 'Users & Access',
    to: '/admin/users',
    icon: Shield,
    end: false,
    superAdminOnly: true,
  },
  {
    label: 'Reports',
    to: '/admin/reports',
    icon: FileBarChart2,
    end: false,
    superAdminOnly: false,
  },
  {
    label: 'Audit Logs',
    to: '/admin/audit-logs',
    icon: History,
    end: false,
    superAdminOnly: true,
  },
]

export default function AdminSidebar({ previewRole = 'SUPER_ADMIN', ...props }) {
  const visibleItems =
    previewRole === 'DEPARTMENT_ADMIN'
      ? ADMIN_NAV_ITEMS.filter((item) => !item.superAdminOnly)
      : ADMIN_NAV_ITEMS

  return (
    <PortalSidebar
      {...props}
      sidebarId="admin-sidebar"
      ariaLabel="Admin navigation"
      portalTitle="Admin Portal"
      navItems={visibleItems}
    />
  )
}
