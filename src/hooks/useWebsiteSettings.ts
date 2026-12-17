import { useEffect, useState } from 'react';
import { COMPANY_INFO } from '../data/company';
import { fetchPublicSiteSettings, type PublicSiteSettings } from '../lib/firebase/firestoreService';

export function useWebsiteSettings() {
  const [settings, setSettings] = useState<PublicSiteSettings | null>(null);

  useEffect(() => {
    let active = true;
    void fetchPublicSiteSettings()
      .then((result) => {
        if (active) setSettings(result);
      })
      .catch((error: unknown) => {
        if (active) console.error('[Website settings] Could not fetch public settings.', error);
      });

    return () => {
      active = false;
    };
  }, []);

  const email = settings?.email?.trim() || COMPANY_INFO.email;
  const phone = settings?.phone?.trim();
  const units = COMPANY_INFO.units.map((unit, index) =>
    index === 0 && settings?.address?.trim()
      ? { ...unit, address: settings.address }
      : unit
  );

  return {
    email,
    phones: phone ? [phone] : COMPANY_INFO.phones,
    units,
  };
}
