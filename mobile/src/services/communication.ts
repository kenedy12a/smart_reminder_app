import { Linking, Platform } from 'react-native';

export async function callPerson(phone: string) {
  const url = `tel:${phone.replace(/\s/g, '')}`;
  const can = await Linking.canOpenURL(url);
  if (can) await Linking.openURL(url);
}

export async function sendSMS(phone: string, message: string) {
  const separator = Platform.OS === 'ios' ? '&' : '?';
  const url = `sms:${phone.replace(/\s/g, '')}${separator}body=${encodeURIComponent(message)}`;
  const can = await Linking.canOpenURL(url);
  if (can) await Linking.openURL(url);
}

export async function sendEmail(email: string, subject: string, body: string) {
  const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const can = await Linking.canOpenURL(url);
  if (can) await Linking.openURL(url);
}

export async function openWhatsApp(phone: string, message: string) {
  const cleanPhone = phone.replace(/[^0-9+]/g, '').replace(/^\+/, '');
  const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  const can = await Linking.canOpenURL(url);
  if (can) {
    await Linking.openURL(url);
  } else {
    await Linking.openURL(`sms:${phone}?body=${encodeURIComponent(message)}`);
  }
}

export function buildReminderMessage(
  name: string,
  amount: string,
  dueDate: string,
  template: string
): string {
  return template
    .replace('{{name}}', name)
    .replace('{{amount}}', amount)
    .replace('{{date}}', dueDate);
}
