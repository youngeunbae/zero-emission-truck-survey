// On-screen text shared by every chart (design §9).
export const chartContent = {
  viewTable: 'View data table',
  downloadPng: 'Download PNG',
  moreInfo: (about: string) => `More about: ${about}`,
  lower: (label: string) => `Lower: ${label}`,
  raise: (label: string) => `Raise: ${label}`,
} as const;
