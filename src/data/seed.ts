import type {
  Client,
  Expense,
  Invoice,
  LineItem,
  Settings,
  StoredInvoiceStatus,
  WorkspaceData,
} from './types'

// Concise line-item tuple used only while authoring the seed:
// [description, quantity, unit price in cents].
type ItemSpec = [string, number, number]

function buildItems(invoiceId: string, specs: ItemSpec[]): LineItem[] {
  return specs.map(([description, quantity, unitCents], index) => ({
    id: `${invoiceId}-l${index + 1}`,
    description,
    quantity,
    unitCents,
  }))
}

function invoice(
  seq: number,
  clientId: string,
  issueDate: string,
  dueDate: string,
  status: StoredInvoiceStatus,
  paidDate: string | null,
  taxRatePct: number,
  items: ItemSpec[],
  notes = '',
): Invoice {
  const id = `inv-${seq}`
  return {
    id,
    number: `INV-${seq}`,
    clientId,
    issueDate,
    dueDate,
    status,
    paidDate,
    lineItems: buildItems(id, items),
    taxRatePct,
    notes,
  }
}

export const seedClients: Client[] = [
  {
    id: 'atlas',
    name: 'Atlas Fintech',
    contactName: 'Dana Whitfield',
    email: 'billing@atlasfintech.com',
    phone: '(415) 555-0142',
    address: '500 Sansome St, Suite 900',
    city: 'San Francisco, CA',
    color: '#2563EB',
    createdAt: '2025-11-02',
  },
  {
    id: 'verve',
    name: 'Verve Fitness',
    contactName: 'Marcus Lundy',
    email: 'accounts@vervefitness.com',
    phone: '(312) 555-0119',
    address: '88 W Kinzie St',
    city: 'Chicago, IL',
    color: '#7C3AED',
    createdAt: '2025-12-10',
  },
  {
    id: 'kilim',
    name: 'Kilim Hotels',
    contactName: 'Selin Arslan',
    email: 'finance@kilimhotels.com',
    phone: '(212) 555-0187',
    address: '240 Central Park S',
    city: 'New York, NY',
    color: '#DC2626',
    createdAt: '2025-09-21',
  },
  {
    id: 'nova',
    name: 'Nova SaaS',
    contactName: 'Priya Anand',
    email: 'ap@novasaas.io',
    phone: '(206) 555-0164',
    address: '1201 2nd Ave',
    city: 'Seattle, WA',
    color: '#0891B2',
    createdAt: '2026-01-14',
  },
  {
    id: 'harbor',
    name: 'Harbor & Fifth',
    contactName: 'Elena Ross',
    email: 'hello@harborandfifth.com',
    phone: '(503) 555-0173',
    address: '410 SW Oak St',
    city: 'Portland, OR',
    color: '#059669',
    createdAt: '2025-10-05',
  },
  {
    id: 'meridian',
    name: 'Meridian Health',
    contactName: 'Dr. Omar Reyes',
    email: 'invoices@meridianhealth.org',
    phone: '(617) 555-0198',
    address: '75 Longwood Ave',
    city: 'Boston, MA',
    color: '#0D9488',
    createdAt: '2025-08-30',
  },
  {
    id: 'oakline',
    name: 'Oakline Coffee',
    contactName: 'Rae Coleman',
    email: 'rae@oaklinecoffee.com',
    phone: '(512) 555-0155',
    address: '1600 S Congress Ave',
    city: 'Austin, TX',
    color: '#B45309',
    createdAt: '2026-02-18',
  },
  {
    id: 'ridgeway',
    name: 'Ridgeway Legal',
    contactName: 'Grant Ridgeway',
    email: 'billing@ridgewaylegal.com',
    phone: '(404) 555-0126',
    address: '191 Peachtree St NE',
    city: 'Atlanta, GA',
    color: '#4F46E5',
    createdAt: '2025-12-01',
  },
  {
    id: 'corta',
    name: 'Corta Studios',
    contactName: 'Noa Berger',
    email: 'studio@corta.design',
    phone: '(310) 555-0138',
    address: '2210 Main St',
    city: 'Santa Monica, CA',
    color: '#DB2777',
    createdAt: '2026-03-08',
  },
  {
    id: 'bright',
    name: 'Bright Harbor Media',
    contactName: 'Tom Sitole',
    email: 'ap@brightharbor.tv',
    phone: '(305) 555-0111',
    address: '1101 Brickell Ave',
    city: 'Miami, FL',
    color: '#EA580C',
    createdAt: '2025-11-19',
  },
]

// 34 invoices spanning Feb–Jul 2026 across every client. `sent` invoices whose
// due date is before 2026-07-08 (see TODAY) surface as overdue in the UI.
export const seedInvoices: Invoice[] = [
  invoice(101, 'kilim', '2026-02-03', '2026-02-17', 'paid', '2026-02-14', 0, [
    ['Booking engine integration', 1, 420000],
    ['Photography art direction', 1, 210000],
  ]),
  invoice(102, 'harbor', '2026-02-06', '2026-03-08', 'paid', '2026-03-02', 0, [
    ['Brand strategy workshop', 1, 180000],
    ['Logo system', 1, 260000],
  ]),
  invoice(103, 'atlas', '2026-02-11', '2026-02-25', 'paid', '2026-02-24', 8.5, [
    ['Design retainer — February', 1, 320000],
  ]),
  invoice(104, 'meridian', '2026-02-15', '2026-03-17', 'paid', '2026-03-14', 6.25, [
    ['Patient portal — discovery', 1, 240000],
    ['Accessibility audit', 1, 90000],
  ]),
  invoice(105, 'verve', '2026-02-20', '2026-03-06', 'paid', '2026-03-05', 0, [
    ['Membership app — sprint 3', 1, 165000],
    ['Support retainer', 1, 50000],
  ]),
  invoice(106, 'ridgeway', '2026-02-24', '2026-03-26', 'paid', '2026-03-20', 0, [
    ['Case-management dashboard', 1, 380000],
  ]),
  invoice(107, 'bright', '2026-03-02', '2026-03-16', 'paid', '2026-03-15', 0, [
    ['Campaign microsite', 1, 220000],
    ['Motion graphics package', 2, 45000],
  ]),
  invoice(108, 'nova', '2026-03-05', '2026-04-04', 'paid', '2026-03-30', 8.5, [
    ['Onboarding flow redesign', 1, 260000],
    ['Analytics dashboard', 1, 130000],
  ]),
  invoice(109, 'oakline', '2026-03-09', '2026-03-23', 'paid', '2026-03-21', 8.25, [
    ['E-commerce storefront', 1, 340000],
  ]),
  invoice(110, 'atlas', '2026-03-12', '2026-03-26', 'paid', '2026-03-25', 8.5, [
    ['Design retainer — March', 1, 320000],
  ]),
  invoice(111, 'corta', '2026-03-18', '2026-04-17', 'paid', '2026-04-10', 0, [
    ['Design system build', 1, 410000],
    ['Component documentation', 1, 120000],
  ]),
  invoice(112, 'kilim', '2026-03-22', '2026-04-05', 'paid', '2026-04-01', 0, [
    ['Loyalty program UX', 1, 280000],
  ]),
  invoice(113, 'harbor', '2026-03-27', '2026-04-26', 'paid', '2026-04-19', 0, [
    ['Marketing site — build', 1, 300000],
    ['Copywriting', 1, 80000],
  ]),
  invoice(114, 'meridian', '2026-04-01', '2026-05-01', 'paid', '2026-04-28', 6.25, [
    ['Patient portal — sprint 1', 1, 300000],
  ]),
  invoice(115, 'verve', '2026-04-04', '2026-04-18', 'paid', '2026-04-17', 0, [
    ['Membership app — sprint 4', 1, 165000],
    ['Support retainer', 1, 50000],
  ]),
  invoice(116, 'nova', '2026-04-08', '2026-05-08', 'paid', '2026-05-02', 8.5, [
    ['Billing settings module', 1, 190000],
    ['QA & handoff', 1, 60000],
  ]),
  invoice(117, 'atlas', '2026-04-13', '2026-04-27', 'paid', '2026-04-26', 8.5, [
    ['Design retainer — April', 1, 320000],
  ]),
  invoice(118, 'bright', '2026-04-17', '2026-05-01', 'paid', '2026-04-30', 0, [
    ['Video series — episode 1', 1, 175000],
  ]),
  invoice(119, 'ridgeway', '2026-04-21', '2026-05-21', 'paid', '2026-05-16', 0, [
    ['Client intake automation', 1, 260000],
  ]),
  invoice(120, 'oakline', '2026-04-27', '2026-05-11', 'paid', '2026-05-09', 8.25, [
    ['Subscription flow', 1, 150000],
    ['Loyalty card design', 1, 40000],
  ]),
  invoice(121, 'corta', '2026-05-04', '2026-06-03', 'paid', '2026-05-29', 0, [
    ['Product landing page', 1, 220000],
  ]),
  invoice(122, 'atlas', '2026-05-11', '2026-05-25', 'paid', '2026-05-22', 8.5, [
    ['Design retainer — May', 1, 320000],
  ]),
  invoice(123, 'kilim', '2026-05-15', '2026-06-14', 'paid', '2026-06-06', 0, [
    ['Concierge chat integration', 1, 240000],
    ['Content migration', 1, 70000],
  ]),
  invoice(124, 'meridian', '2026-05-20', '2026-06-19', 'paid', '2026-06-12', 6.25, [
    ['Patient portal — sprint 2', 1, 300000],
  ]),
  invoice(125, 'harbor', '2026-05-26', '2026-06-25', 'sent', null, 0, [
    ['Rebrand rollout — phase 1', 1, 260000],
    ['Social templates', 1, 60000],
  ]),
  invoice(126, 'bright', '2026-06-01', '2026-06-15', 'sent', null, 0, [
    ['Video series — episode 2', 1, 175000],
  ]),
  invoice(127, 'nova', '2026-06-05', '2026-06-19', 'sent', null, 8.5, [
    ['Reporting exports', 1, 210000],
  ]),
  invoice(128, 'verve', '2026-06-10', '2026-06-24', 'sent', null, 0, [
    ['Membership app — sprint 5', 1, 165000],
    ['Support retainer', 1, 50000],
  ]),
  invoice(129, 'ridgeway', '2026-06-16', '2026-06-30', 'sent', null, 0, [
    ['Matter analytics report', 1, 180000],
  ]),
  invoice(130, 'atlas', '2026-06-18', '2026-07-02', 'sent', null, 8.5, [
    ['Design retainer — June', 1, 320000],
  ]),
  invoice(131, 'oakline', '2026-06-24', '2026-07-24', 'sent', null, 8.25, [
    ['Seasonal campaign page', 1, 120000],
  ]),
  invoice(132, 'corta', '2026-06-29', '2026-07-13', 'sent', null, 0, [
    ['Marketing illustrations', 6, 25000],
  ]),
  invoice(133, 'kilim', '2026-07-01', '2026-07-15', 'sent', null, 0, [
    ['Spa booking module', 1, 220000],
  ]),
  invoice(134, 'meridian', '2026-07-06', '2026-08-05', 'draft', null, 6.25, [
    ['Patient portal — sprint 3', 1, 300000],
    ['Telehealth prototype', 1, 140000],
  ]),
]

export const seedExpenses: Expense[] = [
  { id: 'exp-201', date: '2026-02-02', vendor: 'Figma', category: 'Software', amountCents: 4500, note: 'Design seats', hasReceipt: true },
  { id: 'exp-202', date: '2026-02-05', vendor: 'Adobe', category: 'Software', amountCents: 5999, note: 'Creative Cloud', hasReceipt: true },
  { id: 'exp-203', date: '2026-02-11', vendor: 'WeWork', category: 'Office', amountCents: 65000, note: 'Studio desk — Feb', hasReceipt: true },
  { id: 'exp-204', date: '2026-02-19', vendor: 'Delta Airlines', category: 'Travel', amountCents: 41800, note: 'Client on-site — Chicago', hasReceipt: false },
  { id: 'exp-205', date: '2026-02-27', vendor: 'Stripe', category: 'Fees', amountCents: 9240, note: 'Processing fees', hasReceipt: true },
  { id: 'exp-206', date: '2026-03-03', vendor: 'Figma', category: 'Software', amountCents: 4500, note: 'Design seats', hasReceipt: true },
  { id: 'exp-207', date: '2026-03-08', vendor: 'Upwork', category: 'Contractors', amountCents: 120000, note: 'Freelance illustrator', hasReceipt: true },
  { id: 'exp-208', date: '2026-03-14', vendor: 'Google Ads', category: 'Marketing', amountCents: 38000, note: 'Lead-gen campaign', hasReceipt: true },
  { id: 'exp-209', date: '2026-03-22', vendor: 'Apple', category: 'Hardware', amountCents: 219900, note: 'Studio display', hasReceipt: true },
  { id: 'exp-210', date: '2026-03-29', vendor: 'Stripe', category: 'Fees', amountCents: 10120, note: 'Processing fees', hasReceipt: true },
  { id: 'exp-211', date: '2026-04-02', vendor: 'Figma', category: 'Software', amountCents: 4500, note: 'Design seats', hasReceipt: true },
  { id: 'exp-212', date: '2026-04-09', vendor: 'WeWork', category: 'Office', amountCents: 65000, note: 'Studio desk — Apr', hasReceipt: true },
  { id: 'exp-213', date: '2026-04-16', vendor: 'Notion', category: 'Software', amountCents: 2000, note: 'Team workspace', hasReceipt: false },
  { id: 'exp-214', date: '2026-04-23', vendor: 'Amtrak', category: 'Travel', amountCents: 18600, note: 'Client on-site — Boston', hasReceipt: false },
  { id: 'exp-215', date: '2026-04-30', vendor: 'Stripe', category: 'Fees', amountCents: 11380, note: 'Processing fees', hasReceipt: true },
  { id: 'exp-216', date: '2026-05-04', vendor: 'Figma', category: 'Software', amountCents: 4500, note: 'Design seats', hasReceipt: true },
  { id: 'exp-217', date: '2026-05-12', vendor: 'Upwork', category: 'Contractors', amountCents: 90000, note: 'Freelance developer', hasReceipt: true },
  { id: 'exp-218', date: '2026-05-18', vendor: 'Meta Ads', category: 'Marketing', amountCents: 42000, note: 'Retargeting campaign', hasReceipt: true },
  { id: 'exp-219', date: '2026-05-26', vendor: 'Staples', category: 'Office', amountCents: 8700, note: 'Print supplies', hasReceipt: false },
  { id: 'exp-220', date: '2026-05-30', vendor: 'Stripe', category: 'Fees', amountCents: 12640, note: 'Processing fees', hasReceipt: true },
  { id: 'exp-221', date: '2026-06-03', vendor: 'Figma', category: 'Software', amountCents: 4500, note: 'Design seats', hasReceipt: true },
  { id: 'exp-222', date: '2026-06-10', vendor: 'WeWork', category: 'Office', amountCents: 65000, note: 'Studio desk — Jun', hasReceipt: true },
  { id: 'exp-223', date: '2026-06-17', vendor: 'United Airlines', category: 'Travel', amountCents: 38900, note: 'Client on-site — Miami', hasReceipt: false },
  { id: 'exp-224', date: '2026-06-24', vendor: 'Upwork', category: 'Contractors', amountCents: 75000, note: 'Freelance copywriter', hasReceipt: true },
  { id: 'exp-225', date: '2026-06-29', vendor: 'Stripe', category: 'Fees', amountCents: 13210, note: 'Processing fees', hasReceipt: true },
  { id: 'exp-226', date: '2026-07-02', vendor: 'Figma', category: 'Software', amountCents: 4500, note: 'Design seats', hasReceipt: true },
  { id: 'exp-227', date: '2026-07-05', vendor: 'LinkedIn', category: 'Marketing', amountCents: 29900, note: 'Sponsored posts', hasReceipt: true },
]

export const seedSettings: Settings = {
  businessName: 'Meridian Studio',
  ownerName: 'Jordan Ellery',
  email: 'jordan@meridianstudio.co',
  phone: '(415) 555-0100',
  address: '1035 Market St, Suite 300',
  city: 'San Francisco, CA 94103',
  currency: 'USD',
  defaultTaxRatePct: 8.5,
  invoicePrefix: 'INV-',
  nextInvoiceSeq: 135,
  paymentTermsDays: 14,
  paymentMethods: [
    { id: 'pm-ach', label: 'Bank transfer (ACH)', detail: 'Routing 021000021 · Acct ••4471', enabled: true },
    { id: 'pm-card', label: 'Credit card', detail: 'Visa, Mastercard, Amex via Stripe', enabled: true },
    { id: 'pm-check', label: 'Paper check', detail: 'Mailed to studio address', enabled: false },
  ],
}

export function buildSeedData(): WorkspaceData {
  return {
    clients: seedClients,
    invoices: seedInvoices,
    expenses: seedExpenses,
    settings: seedSettings,
  }
}
