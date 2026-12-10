type P = { size?: number };
const S = ({ size = 22, children }: P & { children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const RIOrders = (p: P) => <S {...p}><path d="M8 8h10l1 12H7z" /><path d="M10.500 8V6.500a2.500 2.500 0 0 1 5 0V8M4 10l2-1v10" /></S>;
export const RIUser = (p: P) => <S {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></S>;
export const RICard = (p: P) => <S {...p}><rect x="3" y="5.500" width="18" height="13" rx="2.500" /><path d="M3 10h18M6.500 15h4" /></S>;
export const RIHelp = (p: P) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.4-1 .9-1 1.700M12 17h.01" /></S>;
export const RILock = (p: P) => <S {...p}><rect x="5" y="10.500" width="14" height="10" rx="2.500" /><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500" /></S>;
export const RIPhone = (p: P) => <S {...p}><rect x="7" y="3" width="10" height="18" rx="2.500" /><path d="M11 18h2" /></S>;
export const RIMail = (p: P) => <S {...p}><rect x="3" y="5.500" width="18" height="13" rx="2.500" /><path d="M4 8l8 6 8-6" /></S>;
export const RILogout = (p: P) => <S {...p}><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9" /></S>;
export const RIChevron = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>;
export const RIBack = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>;
export const RIPin = (p: P) => <S {...p}><path d="M12 21s-6.500-5.600-6.500-10.500a6.500 6.500 0 0 1 13 0C18.500 15.400 12 21 12 21z" /><circle cx="12" cy="10.500" r="2.300" /></S>;
