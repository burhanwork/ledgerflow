export type InvoiceStatus = 'draft' | 'due' | 'paid' | 'overdue'

export type LineItem = {
  description: string
  amount: number
}

export type Invoice = {
  id: string
  number: string
  client: string
  clientInitials: string
  clientColor: string
  email: string
  status: InvoiceStatus
  dateLabel: string
  issuedLabel: string
  lineItems: LineItem[]
  taxRate: number
}

export type ActivityEvent = {
  label: string
  meta: string
  done: boolean
}

export type Kpi = {
  value: string
  label: string
  delta: string
  trend: 'up' | 'down'
}

export type MonthlyPoint = {
  month: string
  value: number
  hot?: boolean
}

export type TopClient = {
  name: string
  initials: string
  color: string
  meta: string
  total: number
}

export const invoices: Invoice[] = [
  {
    id: 'INV-0142',
    number: 'INV-0142',
    client: 'Atlas Fintech',
    clientInitials: 'AT',
    clientColor: '#2563EB',
    email: 'billing@atlasfintech.com',
    status: 'due',
    dateLabel: 'due May 18',
    issuedLabel: '#0142 · May 4, 2026',
    taxRate: 0,
    lineItems: [
      { description: 'Brand identity system', amount: 2400 },
      { description: 'Marketing site (design + build)', amount: 1800 },
      { description: 'Hosting setup · annual', amount: 600 },
    ],
  },
  {
    id: 'INV-0141',
    number: 'INV-0141',
    client: 'Verve Fitness',
    clientInitials: 'VF',
    clientColor: '#7C3AED',
    email: 'accounts@vervefitness.com',
    status: 'paid',
    dateLabel: 'paid May 9',
    issuedLabel: '#0141 · Apr 27, 2026',
    taxRate: 0,
    lineItems: [
      { description: 'Membership app — sprint 4', amount: 1650 },
      { description: 'Support retainer', amount: 500 },
    ],
  },
  {
    id: 'INV-0139',
    number: 'INV-0139',
    client: 'Kilim Hotels',
    clientInitials: 'KH',
    clientColor: '#DC2626',
    email: 'finance@kilimhotels.com',
    status: 'overdue',
    dateLabel: '12 days overdue',
    issuedLabel: '#0139 · Apr 15, 2026',
    taxRate: 0,
    lineItems: [
      { description: 'Booking engine integration', amount: 4200 },
      { description: 'Photography direction', amount: 2100 },
    ],
  },
  {
    id: 'INV-0138',
    number: 'INV-0138',
    client: 'Nova SaaS',
    clientInitials: 'NS',
    clientColor: '#0891B2',
    email: 'ap@novasaas.io',
    status: 'paid',
    dateLabel: 'paid Apr 30',
    issuedLabel: '#0138 · Apr 12, 2026',
    taxRate: 0,
    lineItems: [
      { description: 'Onboarding flow redesign', amount: 2600 },
      { description: 'Analytics dashboard', amount: 1300 },
    ],
  },
]

export const activityByInvoice: Record<string, ActivityEvent[]> = {
  'INV-0142': [
    { label: 'Viewed by client', meta: 'yesterday, 4:12 PM', done: true },
    { label: 'Sent to billing@atlasfintech.com', meta: 'May 4', done: true },
    { label: 'Payment pending…', meta: '', done: false },
  ],
}

export const revenueKpis: Kpi[] = [
  { value: '$127,400', label: 'Collected YTD', delta: '+22%', trend: 'up' },
  { value: '$18,420', label: 'Outstanding', delta: '2 overdue', trend: 'down' },
  { value: '11 days', label: 'Avg. time to paid', delta: '−3d', trend: 'up' },
  { value: '18', label: 'Active clients', delta: '+4', trend: 'up' },
]

export const monthlyCollected: MonthlyPoint[] = [
  { month: 'Dec', value: 38 },
  { month: 'Jan', value: 52 },
  { month: 'Feb', value: 44 },
  { month: 'Mar', value: 66 },
  { month: 'Apr', value: 92, hot: true },
  { month: 'May', value: 58 },
]

export const topClients: TopClient[] = [
  {
    name: 'Atlas Fintech',
    initials: 'AT',
    color: '#2563EB',
    meta: '4 invoices this year',
    total: 31200,
  },
  {
    name: 'Kilim Hotels',
    initials: 'KH',
    color: '#DC2626',
    meta: '3 invoices this year',
    total: 24600,
  },
]
