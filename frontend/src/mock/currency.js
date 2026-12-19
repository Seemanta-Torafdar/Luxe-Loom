export const INITIAL_CURRENCY_STATE = {
  baseCurrency: 'CNY',
  targetCurrency: 'BDT',
  cnyToBdtRate: 17,
  autoSyncEnabled: false,
  lastUpdated: '2026-12-19 10:30 AM BST',
  history: [
    { id: 'cur-1', date: '2026-12-19', rate: 17.0, note: 'Standard Daily Import Rate', updatedBy: 'Admin Treasury' },
    { id: 'cur-2', date: '2026-12-15', rate: 16.95, note: 'RMB Settlement Adjustment', updatedBy: 'Admin Treasury' },
    { id: 'cur-3', date: '2026-12-10', rate: 16.9, note: 'Mid-Month FX Update', updatedBy: 'Auto Feed' },
    { id: 'cur-4', date: '2026-12-01', rate: 16.85, note: 'December Opening Rate', updatedBy: 'Admin Treasury' },
    { id: 'cur-5', date: '2026-11-20', rate: 16.8, note: 'Seasonal Cargo Adjustment', updatedBy: 'Admin Treasury' },
  ],
};
