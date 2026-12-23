import QRCode from 'qrcode'

export const residentProfile = {
  fullName: 'Juan Dela Cruz',
  role: 'Resident',
  email: 'juan.delacruz@example.com',
  phone: '+63 912 345 6789',

  blockNo: '12',
  lotNo: '8',
  houseAddress: 'Maple Street, Greenview Subdivision',

  memberSince: 'March 15, 2026',
  residentType: 'Homeowner',
  status: 'Active',

  photo: '/images/resident-avatar.jpg',

  // Sample resident entry-pass identifier
  entryPassId: 'HML-2026-B12-L8-001',
}

export const sidebarItems = [
  {
    label: 'Home',
    icon: '⌂',
    path: '/',
  },
  {
    label: 'Request Facilities',
    icon: '♢',
    path: '/facilities',
  },
  {
    label: 'Track Bills',
    icon: '▣',
    path: '/bills',
  },
  {
    label: 'View Announcements',
    icon: '⚑',
    path: '/announcements',
  },
  {
    label: 'Report Concern',
    icon: '▤',
    path: '/report-concern',
  },
  {
    label: 'About Me',
    icon: '♙',
    path: '/profile',
  },
]

export const recentActivities = [
  {
    id: 1,
    title: 'Basketball Court',
    date: 'Sept. 14, 2026',
    time: '4:00 PM - 6:00 PM',
    status: 'Approved',
    statusClass: 'approved',
    icon: '◉',
    iconColor: 'purple',
  },
  {
    id: 2,
    title: 'Basketball Court',
    date: 'Sept. 12, 2026',
    time: '2:00 PM - 5:00 PM',
    status: 'Completed',
    statusClass: 'completed',
    icon: '◉',
    iconColor: 'purple',
  },
  {
    id: 3,
    title: 'Chairs & Tables',
    date: 'Sept. 10, 2026',
    time: '10:00 AM - 12:00 PM',
    status: 'Completed',
    statusClass: 'completed',
    icon: '▣',
    iconColor: 'pink',
  },
  {
    id: 4,
    title: 'Community Hall',
    date: 'Sept. 8, 2026',
    time: '1:00 PM - 4:00 PM',
    status: 'Pending',
    statusClass: 'pending',
    icon: '⌂',
    iconColor: 'purple',
  },
  {
    id: 5,
    title: 'Basketball Court',
    date: 'Sept. 5, 2026',
    time: '5:00 PM - 7:00 PM',
    status: 'Cancelled',
    statusClass: 'cancelled',
    icon: '◉',
    iconColor: 'purple',
  },
]

/**
 * Generates a QR code for the resident entry pass.
 * Install the package first:
 * npm install qrcode
 */
export async function getEntryPassQR(entryPassId) {
  try {
    return await QRCode.toDataURL(entryPassId, {
      width: 260,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    })
  } catch (error) {
    console.error('Failed to generate resident QR code:', error)
    return ''
  }
}
