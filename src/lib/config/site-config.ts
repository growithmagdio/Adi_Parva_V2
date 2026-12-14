export interface SiteConfig {
  whatsappNumber: string;
  displayPhone: string;
  contactEmail: string;
  isWhatsAppEnabled: boolean;
  /** Social profiles. Leave the env var empty and the icon is not shown. */
  social: { instagram?: string; facebook?: string; youtube?: string };
}

export function getSiteConfig(): SiteConfig {
  const rawNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919791777949';
  const displayPhone = process.env.NEXT_PUBLIC_CONTACT_PHONE || '+91 97917 77949';
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'atelier@adiparva.com';

  return {
    whatsappNumber: rawNumber.trim(),
    displayPhone: displayPhone.trim(),
    contactEmail: contactEmail.trim(),
    isWhatsAppEnabled: Boolean(rawNumber && rawNumber.trim().length >= 10),
    social: {
      instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || undefined,
      facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || undefined,
      youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || undefined,
    },
  };
}
