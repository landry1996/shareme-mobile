// Account types
export type AccountType = 'FREE' | 'PRO';

// Contact profile types
export type ProfileType = 'PRO' | 'PRIVATE' | 'SOCIAL' | 'DATING' | 'EVENT';

// Device-related enums
export type DevicePlatform = 'ANDROID' | 'IOS' | 'OTHER';
export type DeviceType = 'PHONE' | 'TABLET' | 'OTHER';

// Share token enums
export type ShareTokenStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED';
export type ShareTokenType = 'STANDARD' | 'GHOST' | 'RENCONTRE' | 'EVENT';

// User roles
export type Role = 'USER' | 'PRO_USER' | 'ADMIN';

// QR Code enums
export type QrCodeFormat = 'PNG' | 'SVG';
export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';
