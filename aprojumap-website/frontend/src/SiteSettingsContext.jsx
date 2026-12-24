import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api/client';
import { site as defaults } from './siteInfo';

const SiteSettingsContext = createContext({ site: defaults, refreshSiteSettings: async () => {} });

export function SiteSettingsProvider({ children }) {
  const [site, setSite] = useState(defaults);
  const refreshSiteSettings = useCallback(async () => {
    try {
      const data = await api('/settings');
      if (data.settings) setSite({ ...defaults, ...data.settings });
    } catch {
      // Keep the built-in contact details if the settings service is temporarily unavailable.
    }
  }, []);

  useEffect(() => { refreshSiteSettings(); }, [refreshSiteSettings]);
  useEffect(() => { document.documentElement.dataset.theme = site.theme || 'ocean'; }, [site.theme]);

  return (
    <SiteSettingsContext.Provider value={{ site, refreshSiteSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

