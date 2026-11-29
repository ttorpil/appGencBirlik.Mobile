import { useEffect, useState } from 'react';
import { api } from './api';

export interface SiteSettings {
  phone: string;
  email: string;
  address: string;
  footerText: string;
  twitter: string;
  instagram: string;
  facebook: string;
  youtube: string;
  mapUrl: string;
}

/** API'ye ulaşılamazsa kullanılacak değerler (gencbirlik.org.tr, Kasım 2026). */
export const DEFAULT_SETTINGS: SiteSettings = {
  phone: '+90 (212) 516 41 27',
  email: 'iletisim@gencbirlik.org.tr',
  address: 'Emin Sinan, 34126 Fatih/İstanbul',
  footerText: 'Dava büyük, zaman dar ve tek kurtuluş BİRLİK olmakta…',
  twitter: 'https://x.com/gencbirlik',
  instagram: 'https://www.instagram.com/genc.birlik/',
  facebook: 'https://www.facebook.com/GencBirlik',
  youtube: 'https://www.youtube.com/channel/UCTATYzb4hIiUJDtc_GpB-Tg',
  mapUrl: '',
};

const KEYS: Record<keyof SiteSettings, string> = {
  phone: 'PhoneNumber',
  email: 'Email',
  address: 'Address',
  footerText: 'FooterText',
  twitter: 'SocialMediaTwitter',
  instagram: 'SocialMediaInstagram',
  facebook: 'SocialMediaFacebook',
  youtube: 'SocialMediaYoutube',
  mapUrl: 'google-location-url',
};

let cache: SiteSettings | null = null;
let inflight: Promise<SiteSettings> | null = null;

export const fetchSiteSettings = (): Promise<SiteSettings> => {
  if (cache) {
    return Promise.resolve(cache);
  }
  if (!inflight) {
    const entries = Object.entries(KEYS) as [keyof SiteSettings, string][];
    inflight = Promise.all(
      entries.map(async ([field, key]) => {
        try {
          const res = await api.getSetting(key);
          const value = res.data?.success ? res.data.data : null;
          return [field, typeof value === 'string' && value.trim() ? value.trim() : DEFAULT_SETTINGS[field]];
        } catch {
          return [field, DEFAULT_SETTINGS[field]];
        }
      }),
    ).then(pairs => {
      cache = Object.fromEntries(pairs) as SiteSettings;
      inflight = null;
      return cache;
    });
  }
  return inflight;
};

export const useSiteSettings = () => {
  const [settings, setSettings] = useState<SiteSettings>(cache || DEFAULT_SETTINGS);
  useEffect(() => {
    let active = true;
    fetchSiteSettings().then(s => active && setSettings(s));
    return () => {
      active = false;
    };
  }, []);
  return settings;
};
