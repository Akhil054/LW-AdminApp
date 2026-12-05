export const ACCOUNTS = {
  admin: {
    email: 'admin@e2e.test',
    password: 'e2e-admin-password',
    storage: 'playwright/.auth/admin.json',
  },
  viewer: {
    email: 'viewer@e2e.test',
    password: 'e2e-admin-password',
    storage: 'playwright/.auth/viewer.json',
  },
} as const;

export const LISTS = [
  { path: 'demo-requests', heading: 'Demo Requests', reference: 'LW-DR-0001' },
  { path: 'contact-enquiries', heading: 'Contact Enquiries', reference: 'LW-CE-0001' },
  { path: 'job-applications', heading: 'Job Applications', reference: 'LW-JA-0001' },
] as const;
