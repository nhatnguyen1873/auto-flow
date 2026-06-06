import Cryptr from 'cryptr';
import { env } from '@/lib/env';

let cryptrInstance: Cryptr | null = null;

function getCryptr(): Cryptr {
  if (!cryptrInstance) {
    cryptrInstance = new Cryptr(env.CREDENTIAL_ENCRYPTION_SECRET);
  }
  return cryptrInstance;
}

export function encrypt(text: string): string {
  return getCryptr().encrypt(text);
}

export function decrypt(text: string): string {
  return getCryptr().decrypt(text);
}
