export const concernCategories = [
  'Maintenance',
  'Security',
  'Noise Complaint',
  'Garbage and Sanitation',
  'Road and Infrastructure',
  'Water and Electricity',
  'Neighbor Dispute',
  'Other',
]

export const concernStatuses = ['Pending', 'Under Review', 'In Progress', 'Resolved', 'Closed']

const STORAGE_KEY = 'homelink_concerns'

export function getConcerns() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const parsed = stored ? JSON.parse(stored) : []

    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function storeConcerns(concerns) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(concerns))
    return true
  } catch (error) {
    console.error('Unable to save concerns:', error)
    return false
  }
}

export function saveConcern(concern) {
  const concerns = getConcerns()

  concerns.unshift(concern)

  return storeConcerns(concerns)
}

export function updateConcern(id, updater) {
  const concerns = getConcerns()
  const index = concerns.findIndex((concern) => concern.id === id)

  if (index === -1) return null

  const updatedConcern = updater({ ...concerns[index] })

  concerns[index] = updatedConcern

  const saved = storeConcerns(concerns)

  return saved ? updatedConcern : null
}

export function generateTrackingCode() {
  const year = new Date().getFullYear()
  const timestamp = Date.now().toString().slice(-8)

  return `CON-${year}-${timestamp}`
}

export function formatDate(value) {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return date.toLocaleString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getStatusClass(status) {
  const classes = {
    Pending: 'status-pending',
    'Under Review': 'status-review',
    'In Progress': 'status-progress',
    Resolved: 'status-resolved',
    Closed: 'status-closed',
  }

  return classes[status] || 'status-pending'
}

export function getStatusSteps(concernOrStatus) {
  const concern =
    typeof concernOrStatus === 'object' && concernOrStatus !== null
      ? concernOrStatus
      : { status: concernOrStatus, timeline: [] }

  const order = ['Submitted', 'Under Review', 'In Progress', 'Resolved']

  const descriptions = {
    Submitted: 'Your concern has been received.',
    'Under Review': 'The administration is reviewing your report.',
    'In Progress': 'The concern is currently being addressed.',
    Resolved: 'The administration has marked the concern as resolved.',
  }

  const timeline = Array.isArray(concern.timeline) ? concern.timeline : []

  const currentStatus = concern.status
  const currentIndex =
    {
      Pending: 0,
      'Under Review': 1,
      'In Progress': 2,
      Resolved: 3,
      Closed: 3,
    }[currentStatus] ?? 0

  return order.map((label, index) => {
    const historyEntry = timeline.find((entry) => entry.status === label)

    const submittedEntry =
      label === 'Submitted' ? timeline.find((entry) => entry.status === 'Submitted') : null

    const date =
      historyEntry?.date ||
      submittedEntry?.date ||
      (label === 'Submitted' ? concern.createdAt : null)

    return {
      label,
      description: historyEntry?.message || descriptions[label],
      date,
      completed: index <= currentIndex,
      current: index === currentIndex,
    }
  })
}
