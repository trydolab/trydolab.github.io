export const HOSTS = { 50: 'Bea', 100: 'Max', 200: 'Mia', 300: 'Dani' } as const;
export type Host = (typeof HOSTS)[keyof typeof HOSTS];
