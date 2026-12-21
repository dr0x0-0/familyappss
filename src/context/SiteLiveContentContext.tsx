import React, { createContext, useContext, useMemo } from 'react';
import type { Language } from '../types/ecosystem';
import type { SiteOverridesDoc } from '../types/siteOverrides';
import { COPY } from '../data/translations';
import { applyCopyOverrides, type TranslationShape } from '../utils/siteOverrides';

interface SiteLiveContentContextValue {
  overrides: SiteOverridesDoc | null;
}

const SiteLiveContentContext = createContext<SiteLiveContentContextValue>({
  overrides: null,
});

export const SiteLiveContentProvider: React.FC<{
  overrides: SiteOverridesDoc | null;
  children: React.ReactNode;
}> = ({ overrides, children }) => {
  const value = useMemo(() => ({ overrides }), [overrides]);
  return (
    <SiteLiveContentContext.Provider value={value}>
      {children}
    </SiteLiveContentContext.Provider>
  );
};

export function useSiteOverrides(): SiteOverridesDoc | null {
  return useContext(SiteLiveContentContext).overrides;
}

export function useResolvedCopy(lang: Language): TranslationShape {
  const overrides = useSiteOverrides();
  return useMemo(() => {
    const base = COPY[lang] as TranslationShape;
    return applyCopyOverrides(base, lang, overrides);
  }, [lang, overrides]);
}
