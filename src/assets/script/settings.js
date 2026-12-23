/* =========================================
   HOMELINK SETTINGS DATA
========================================= */

// SIDEBAR NAVIGATION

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

// =========================================
// NOTIFICATION PREFERENCES
// =========================================

export const defaultNotifications = [
  {
    id: 1,
    title: 'Facility Request Updates',
    description: 'Receive updates about approved, rejected, or pending facility requests.',
    enabled: true,
  },
  {
    id: 2,
    title: 'Bill Reminders',
    description: 'Receive notifications about upcoming and overdue bills.',
    enabled: true,
  },
  {
    id: 3,
    title: 'Announcements',
    description: 'Stay informed about new subdivision announcements.',
    enabled: true,
  },
  {
    id: 4,
    title: 'Concern Report Updates',
    description: 'Get updates regarding the progress of your reported concerns.',
    enabled: true,
  },
  {
    id: 5,
    title: 'Community Events',
    description: 'Receive information about upcoming subdivision activities.',
    enabled: false,
  },
  {
    id: 6,
    title: 'Payment Confirmations',
    description: 'Receive confirmation when your payments are recorded.',
    enabled: true,
  },
]

// =========================================
// APPEARANCE PREFERENCES
// =========================================

export const defaultPreferences = {
  theme: 'light',
  language: 'English',
  textSize: 'medium',
  dateFormat: 'MMM DD, YYYY',
}

// =========================================
// LOGIN ACTIVITY
// =========================================

export const loginActivities = [
  {
    id: 1,
    device: 'Windows PC',
    browser: 'Chrome',
    location: 'Current device',
    date: 'Nov. 24, 2026 · 8:45 PM',
    current: true,
  },
  {
    id: 2,
    device: 'Android Phone',
    browser: 'Chrome Mobile',
    location: 'Previously used device',
    date: 'Nov. 20, 2026 · 10:30 AM',
    current: false,
  },
  {
    id: 3,
    device: 'Windows Laptop',
    browser: 'Microsoft Edge',
    location: 'Previously used device',
    date: 'Nov. 15, 2026 · 3:15 PM',
    current: false,
  },
]

// =========================================
// FREQUENTLY ASKED QUESTIONS
// =========================================

export const faqItems = [
  {
    id: 1,
    question: 'How do I change my account password?',
    answer:
      'Go to Settings, open Account Settings, select Change Password, and enter your current and new passwords.',
  },
  {
    id: 2,
    question: 'How can I receive bill reminders?',
    answer:
      'Open Notification Preferences and enable Bill Reminders to receive billing notifications when the notification service is connected.',
  },
  {
    id: 3,
    question: 'Where can I view my facility requests?',
    answer:
      'Go to Request Facilities or the My Requests section to review your submitted requests and their statuses.',
  },
  {
    id: 4,
    question: 'How do I report a community concern?',
    answer:
      'Open Report Concern from the sidebar, select a concern category, complete the form, and submit your report.',
  },
  {
    id: 5,
    question: 'How can I contact the subdivision administration?',
    answer: 'Open Settings, go to Help & Support, and select Contact Administration.',
  },
  {
    id: 6,
    question: 'Where can I find my resident entry pass?',
    answer: 'Go to About Me to view your resident information and QR code entry pass.',
  },
  {
    id: 7,
    question: 'Can I change the appearance of HomeLink?',
    answer:
      'Yes. Go to Appearance & Preferences to select a light, dark, or system theme and adjust other display preferences.',
  },
]

// =========================================
// APPLICATION INFORMATION
// =========================================

export const appInformation = {
  name: 'HomeLink',

  version: '1.0.0',

  description: 'A subdivision community management and resident service platform.',

  developer:
    'HomeLink Development Team. Developed as an academic project to provide residents with convenient access to subdivision services and information.',
}
