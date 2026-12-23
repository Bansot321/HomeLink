import { ref, computed } from 'vue'

export function useFacilitiesPage() {
  // ==========================================
  // MODAL / DRAWER
  // ==========================================

  const activeModal = ref(false)
  const selectedFacility = ref('')

  function openRequest(facility) {
    selectedFacility.value = facility
    activeModal.value = true
  }

  function closeRequest() {
    activeModal.value = false
  }

  // ==========================================
  // TIME SLOTS
  // ==========================================

  const timeSlots = [
    '7:00 AM – 8:00 AM',
    '8:00 AM – 11:00 AM',
    '11:00 AM – 1:00 PM',
    '1:00 PM – 3:00 PM',
    '3:00 PM – 5:00 PM',
    '5:00 PM – 9:00 PM',
  ]

  const selectedSlot = ref('')
  const customStart = ref('')
  const customEnd = ref('')

  function selectSlot(slot) {
    selectedSlot.value = slot
  }

  // ==========================================
  // CALENDAR
  // ==========================================

  const selectedDate = ref('')

  const today = new Date()

  const currentMonthIndex = ref(today.getMonth())
  const currentYear = ref(today.getFullYear())

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ]

  const currentMonth = computed(() => monthNames[currentMonthIndex.value])

  const calendarDays = computed(() => {
    const firstDay = new Date(currentYear.value, currentMonthIndex.value, 1).getDay()

    const daysInMonth = new Date(currentYear.value, currentMonthIndex.value + 1, 0).getDate()

    const days = []

    // Blank spaces before the first day
    for (let i = 0; i < firstDay; i++) {
      days.push(null)
    }

    // Actual days
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day)
    }

    return days
  })

  function previousMonth() {
    if (currentMonthIndex.value === 0) {
      currentMonthIndex.value = 11
      currentYear.value--
    } else {
      currentMonthIndex.value--
    }
  }

  function nextMonth() {
    if (currentMonthIndex.value === 11) {
      currentMonthIndex.value = 0
      currentYear.value++
    } else {
      currentMonthIndex.value++
    }
  }

  function selectDate(day) {
    if (!day) return

    const month = String(currentMonthIndex.value + 1).padStart(2, '0')
    const date = String(day).padStart(2, '0')

    selectedDate.value = `${currentYear.value}-${month}-${date}`
  }

  function isSelectedDate(day) {
    if (!day || !selectedDate.value) return false

    const date = new Date(currentYear.value, currentMonthIndex.value, day)

    const formatted = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-')

    return selectedDate.value === formatted
  }

  function isToday(day) {
    if (!day) return false

    return (
      day === today.getDate() &&
      currentMonthIndex.value === today.getMonth() &&
      currentYear.value === today.getFullYear()
    )
  }

  function formatDate(dateString) {
    if (!dateString) return ''

    const date = new Date(`${dateString}T00:00:00`)

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  // ==========================================
  // BASKETBALL REQUEST
  // ==========================================

  const purpose = ref('')

  // ==========================================
  // CHAIRS AND TABLES REQUEST
  // ==========================================

  const eventName = ref('')
  const dateNeeded = ref('')
  const timeNeeded = ref('')
  const venue = ref('')
  const chairCount = ref('')
  const tableCount = ref('')
  const reason = ref('')

  // ==========================================
  // REQUEST LIST
  // ==========================================

  const requestList = ref([
    {
      id: 1,
      type: 'basketball',
      facility: 'Basketball Court',
      date: 'Sept. 14, 2026',
      time: '4:00 PM - 6:00 PM',
      status: 'Approved',
    },
    {
      id: 2,
      type: 'basketball',
      facility: 'Basketball Court',
      date: 'Sept. 12, 2026',
      time: '2:00 PM - 5:00 PM',
      status: 'Completed',
    },
    {
      id: 3,
      type: 'chairs',
      facility: 'Chairs & Tables',
      date: 'Sept. 10, 2026',
      time: '10:00 AM - 12:00 PM',
      status: 'Completed',
    },
  ])

  // ==========================================
  // SUBMIT REQUEST
  // ==========================================

  function submitRequest() {
    // Basketball request
    if (selectedFacility.value === 'basketball') {
      if (!selectedDate.value) {
        alert('Please select a date.')
        return
      }

      if (!selectedSlot.value) {
        alert('Please select a time slot.')
        return
      }

      let finalTime = selectedSlot.value

      if (selectedSlot.value === 'custom') {
        if (!customStart.value || !customEnd.value) {
          alert('Please select your custom start and end times.')
          return
        }

        finalTime = `${customStart.value} - ${customEnd.value}`
      }

      requestList.value.unshift({
        id: Date.now(),
        type: 'basketball',
        facility: 'Basketball Court',
        date: formatDate(selectedDate.value),
        time: finalTime,
        status: 'Pending',
      })

      alert('Basketball Court request submitted successfully!')

      // Reset basketball form
      selectedDate.value = ''
      selectedSlot.value = ''
      purpose.value = ''
      customStart.value = ''
      customEnd.value = ''

      closeRequest()
      return
    }

    // Chairs and tables request
    if (selectedFacility.value === 'chairs') {
      if (!eventName.value.trim()) {
        alert('Please enter your event or activity name.')
        return
      }

      if (!dateNeeded.value) {
        alert('Please select the date needed.')
        return
      }

      if (!timeNeeded.value.trim()) {
        alert('Please enter the time needed.')
        return
      }

      if (!venue.value.trim()) {
        alert('Please enter the venue or location.')
        return
      }

      if (Number(chairCount.value) <= 0 && Number(tableCount.value) <= 0) {
        alert('Please request at least one chair or table.')
        return
      }

      requestList.value.unshift({
        id: Date.now(),
        type: 'chairs',
        facility: 'Chairs & Tables',
        date: formatDate(dateNeeded.value),
        time: timeNeeded.value,
        status: 'Pending',
      })

      alert('Chairs & Tables request submitted successfully!')

      // Reset chairs form
      eventName.value = ''
      dateNeeded.value = ''
      timeNeeded.value = ''
      venue.value = ''
      chairCount.value = ''
      tableCount.value = ''
      reason.value = ''

      closeRequest()
    }
  }

  // ==========================================
  // RETURN DATA AND FUNCTIONS TO THE PAGE
  // ==========================================

  return {
    activeModal,
    selectedFacility,
    requestList,
    timeSlots,
    selectedSlot,
    selectedDate,
    currentMonth,
    currentYear,
    purpose,
    eventName,
    dateNeeded,
    timeNeeded,
    venue,
    chairCount,
    tableCount,
    reason,
    customStart,
    customEnd,

    openRequest,
    closeRequest,
    selectSlot,
    previousMonth,
    nextMonth,
    submitRequest,
    formatDate,
    calendarDays,
    isSelectedDate,
    isToday,
    selectDate,
  }
}
