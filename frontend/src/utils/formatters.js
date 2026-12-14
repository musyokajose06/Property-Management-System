export const money = (value) => `KES ${Number(value).toLocaleString()}`

export const initials = (name) => name.split(' ').map((part) => part[0]).join('').slice(0, 2)

// Derives real-time status from dueDate — never reads stored status
export const paymentStatus = (payment) => {
  if (payment.status === 'paid') return 'paid'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(payment.dueDate)
  return due < today ? 'overdue' : 'pending'
}

export const leaseStatus = (tenant) => {
  if (!tenant.leaseStart || !tenant.leaseEnd) return 'pending'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const start = new Date(tenant.leaseStart)
  const end = new Date(tenant.leaseEnd)
  if (today < start) return 'upcoming'
  if (today > end)   return 'expired'
  const daysLeft = Math.ceil((end - today) / (1000 * 60 * 60 * 24))
  if (daysLeft <= 30) return 'expiring soon'
  return 'active'
}

export const statusStyle = (status) => {
  if (status === 'paid')    return 'bg-[#e6f1e9] text-[#4b765c]'
  if (status === 'overdue') return 'bg-[#fdecea] text-[#c0392b]'
  return 'bg-[#fff0de] text-[#b07d2e]'
}

export const leaseStatusStyle = (status) => {
  if (status === 'active')        return 'bg-[#e6f1e9] text-[#4b765c]'
  if (status === 'expired')       return 'bg-[#fdecea] text-[#c0392b]'
  if (status === 'expiring soon') return 'bg-[#fff0de] text-[#b07d2e]'
  if (status === 'upcoming')      return 'bg-[#e8f0fe] text-[#3b5bdb]'
  return 'bg-[#f0f5f1] text-[#74807b]'
}