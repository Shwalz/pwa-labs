import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonInput,
  IonItem,
  IonList,
  IonNote,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
} from '@ionic/react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';

import { auth, isFirebaseConfigured } from '../firebase';
import { opisBledu } from '../lib/errors';
import './Login.css';

const Login: React.FC = () => {
  const [tryb, setTryb] = useState<'login' | 'rejestracja'>('login');
  const [email, setEmail] = useState('');
  const [haslo, setHaslo] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const wyslij = async () => {
    setError(undefined);
    setBusy(true);
    try {
      if (tryb === 'rejestracja') {
        await createUserWithEmailAndPassword(auth, email.trim(), haslo);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), haslo);
      }
    } catch (err) {
      setError(opisBledu(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div className="logowanie">
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>Wydatki</IonCardTitle>
              <IonCardSubtitle>wspólne i osobiste</IonCardSubtitle>
            </IonCardHeader>
            <IonCardContent>
              {!isFirebaseConfigured && (
                <IonNote color="danger">
                  <p>
                    Brak pliku <code>.env</code> z kluczami Firebase — skopiuj <code>.env.example</code> i wpisz dane
                    swojego projektu.
                  </p>
                </IonNote>
              )}
              <IonSegment value={tryb} onIonChange={(e) => setTryb(e.detail.value as 'login' | 'rejestracja')}>
                <IonSegmentButton value="login">Logowanie</IonSegmentButton>
                <IonSegmentButton value="rejestracja">Rejestracja</IonSegmentButton>
              </IonSegment>
              <IonList>
                <IonItem>
                  <IonInput
                    label="E-mail"
                    labelPlacement="stacked"
                    type="email"
                    inputmode="email"
                    autocomplete="email"
                    value={email}
                    onIonInput={(e) => setEmail(e.detail.value ?? '')}
                  />
                </IonItem>
                <IonItem>
                  <IonInput
                    label="Hasło"
                    labelPlacement="stacked"
                    type="password"
                    autocomplete={tryb === 'login' ? 'current-password' : 'new-password'}
                    value={haslo}
                    onIonInput={(e) => setHaslo(e.detail.value ?? '')}
                  />
                </IonItem>
              </IonList>
              {error && (
                <IonNote color="danger">
                  <p>{error}</p>
                </IonNote>
              )}
              <IonButton expand="block" className="ion-margin-top" disabled={busy} onClick={wyslij}>
                {busy ? <IonSpinner name="dots" /> : tryb === 'login' ? 'Zaloguj się' : 'Utwórz konto'}
              </IonButton>
            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;
