export type DownloadTarget = 'win-x64' | 'mac-arm64' | 'mac-x64' | 'linux-x64';
interface PlatformInfo { maxTouchPoints?: number; userAgent?: string; platform?: string; architecture?: string; }
export function detectPlatformTarget(info?: PlatformInfo): DownloadTarget | null;
export function isDownloadTarget(value: string): value is DownloadTarget;
