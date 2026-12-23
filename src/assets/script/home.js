export const overviewStats = [
  {
    title: 'Outstanding Balance',
    value: '₱2,500.00',
    description: 'Check your unpaid bills',
    icon: '₱',
    color: 'orange',
    route: '/bills',
  },
  {
    title: 'Active Reservations',
    value: '02',
    description: 'Your facility reservations',
    icon: '▦',
    color: 'blue',
    route: '/facility',
  },
  {
    title: 'Pending Requests',
    value: '01',
    description: 'Waiting for approval',
    icon: '◷',
    color: 'purple',
    route: '/facility',
  },
  {
    title: 'Open Concerns',
    value: '01',
    description: 'Concerns being addressed',
    icon: '!',
    color: 'green',
    route: '/reportconcern',
  },
]

export const quickLinks = [
  {
    title: 'Facility Reservation',
    description: 'Book a community facility',
    icon: '▦',
    color: 'blue',
    route: '/facility',
  },
  {
    title: 'Track Bills',
    description: 'View and manage payments',
    icon: '₱',
    color: 'orange',
    route: '/bills',
  },
  {
    title: 'Announcements',
    description: 'Read community updates',
    icon: '♢',
    color: 'purple',
    route: '/announcement',
  },
  {
    title: 'Report a Concern',
    description: 'Send an issue to the admin',
    icon: '!',
    color: 'green',
    route: '/reportconcern',
  },
]

export const recentRequests = [
  {
    id: 1,
    title: 'Clubhouse Reservation',
    description: 'Birthday celebration · Clubhouse',
    date: 'December 20, 2026',
    status: 'Approved',
    statusColor: 'approved',
    icon: '▦',
    iconColor: 'blue',
  },
  {
    id: 2,
    title: 'Streetlight Concern',
    description: 'Reported near Block 3',
    date: 'December 19, 2026',
    status: 'In Progress',
    statusColor: 'in-progress',
    icon: '!',
    iconColor: 'orange',
  },
  {
    id: 3,
    title: 'Basketball Court Reservation',
    description: 'Community activity · Basketball Court',
    date: 'December 18, 2026',
    status: 'Pending',
    statusColor: 'pending',
    icon: '▦',
    iconColor: 'purple',
  },
]

export const announcements = [
  {
    id: 1,
    title: 'Scheduled Water Interruption',
    description: 'Please be advised of the scheduled water service interruption in selected areas.',
    category: 'Advisory',
    date: 'Dec 22, 2026',
    icon: '!',
    color: 'orange',
  },
  {
    id: 2,
    title: 'Community Christmas Celebration',
    description: 'Residents are invited to join our upcoming community Christmas celebration.',
    category: 'Event',
    date: 'Dec 20, 2026',
    icon: '★',
    color: 'purple',
  },
  {
    id: 3,
    title: 'Monthly Association Dues',
    description: 'Residents are reminded to check their monthly dues and payment records.',
    category: 'Reminder',
    date: 'Dec 18, 2026',
    icon: '₱',
    color: 'green',
  },
]

export const communityInfo = [
  {
    title: 'Community Facilities',
    description: 'Explore available facilities and reservation details.',
    icon: '▦',
    color: 'blue',
    route: '/facility',
  },
  {
    title: 'Billing Information',
    description: 'Review your bills, payment records, and balances.',
    icon: '₱',
    color: 'orange',
    route: '/bills',
  },
  {
    title: 'Community Guidelines',
    description: 'Stay informed about reminders and community updates.',
    icon: '♢',
    color: 'purple',
    route: '/announcement',
  },
]

export function handleQuickLink(link, router) {
  if (link?.route) {
    router.push(link.route)
  }
}

export function handleCommunityInfo(info, router) {
  if (info?.route) {
    router.push(info.route)
  }
}
