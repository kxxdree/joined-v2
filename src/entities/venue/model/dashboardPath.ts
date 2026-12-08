export const venueDashboardPath = (slug?: string) =>
  slug ? `/business/dashboard/${encodeURIComponent(slug)}` : '/business/dashboard'
