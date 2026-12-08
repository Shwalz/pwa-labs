import { FirebaseError } from 'firebase/app';

const komunikaty: Record<string, string> = {
  'auth/invalid-email': 'Niepoprawny adres e-mail.',
  'auth/missing-password': 'Podaj hasło.',
  'auth/weak-password': 'Hasło musi mieć co najmniej 6 znaków.',
  'auth/email-already-in-use': 'Konto z tym adresem już istnieje.',
  'auth/invalid-credential': 'Błędny e-mail lub hasło.',
  'auth/user-not-found': 'Błędny e-mail lub hasło.',
  'auth/wrong-password': 'Błędny e-mail lub hasło.',
  'auth/too-many-requests': 'Zbyt wiele prób. Spróbuj później.',
  'auth/network-request-failed': 'Brak połączenia z Firebase.',
  'permission-denied': 'Reguły Firestore nie pozwoliły na tę operację.',
  unavailable: 'Brak połączenia z Firestore.',
};

export function opisBledu(error: unknown): string {
  if (error instanceof FirebaseError) {
    return komunikaty[error.code] ?? `${error.code}`;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Nieznany błąd.';
}
