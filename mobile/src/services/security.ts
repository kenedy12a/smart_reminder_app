import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Crypto from 'expo-crypto';

export type LockType = 'none' | 'pin' | 'pattern' | 'biometric';

export async function getLockType(): Promise<LockType> {
  const type = await SecureStore.getItemAsync('lockType');
  return (type as LockType) || 'none';
}

export async function setLockType(type: LockType) {
  await SecureStore.setItemAsync('lockType', type);
}

export async function setPin(pin: string) {
  const hash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, pin);
  await SecureStore.setItemAsync('pinHash', hash);
}

export async function verifyPin(pin: string): Promise<boolean> {
  const stored = await SecureStore.getItemAsync('pinHash');
  if (!stored) return false;
  const hash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, pin);
  return hash === stored;
}

export async function setPattern(pattern: number[]) {
  await SecureStore.setItemAsync('patternHash', pattern.join(','));
}

export async function verifyPattern(pattern: number[]): Promise<boolean> {
  const stored = await SecureStore.getItemAsync('patternHash');
  if (!stored) return false;
  return stored === pattern.join(',');
}

export async function isBiometricAvailable(): Promise<boolean> {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return compatible && enrolled;
}

export async function authenticateBiometric(): Promise<boolean> {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock Smart Remind',
    fallbackLabel: 'Use PIN',
  });
  return result.success;
}

export async function clearLock() {
  await SecureStore.deleteItemAsync('lockType');
  await SecureStore.deleteItemAsync('pinHash');
  await SecureStore.deleteItemAsync('patternHash');
}

export function isSequentialPin(pin: string): boolean {
  const digits = pin.split('').map(Number);
  let ascending = true;
  let descending = true;
  for (let i = 1; i < digits.length; i++) {
    if (digits[i] !== digits[i - 1] + 1) ascending = false;
    if (digits[i] !== digits[i - 1] - 1) descending = false;
  }
  return ascending || descending;
}
