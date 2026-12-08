import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonPage,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import { signOut } from 'firebase/auth';
import { logOutOutline, notificationsOutline } from 'ionicons/icons';

import { useAuth } from '../auth/authContext';
import { auth } from '../firebase';
import { usePush } from '../hooks/usePush';
import './Lista.css';

const opisStatusu: Record<string, string> = {
  nieznany: 'Powiadomienia nie są jeszcze włączone na tym urządzeniu.',
  wlaczone: 'Urządzenie zarejestrowane w Firebase Cloud Messaging.',
  odmowa: 'Odmówiono zgody na powiadomienia — można ją zmienić w ustawieniach systemu.',
  'brak-wsparcia': 'Ta przeglądarka nie obsługuje powiadomień push.',
  blad: 'Rejestracja się nie udała.',
};

const Account: React.FC = () => {
  const { user } = useAuth();
  const { status, token, error, lastMessage, enable } = usePush(user?.uid);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Konto</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Konto</IonTitle>
          </IonToolbar>
        </IonHeader>

        <div className="tresc">
          <IonList>
            <IonListHeader>
              <IonLabel>Zalogowany użytkownik</IonLabel>
            </IonListHeader>
            <IonItem>
              <IonLabel>
                <h2>{user?.email}</h2>
                <p className="uid">{user?.uid}</p>
              </IonLabel>
            </IonItem>
          </IonList>

          <IonList>
            <IonListHeader>
              <IonLabel>Powiadomienia push</IonLabel>
            </IonListHeader>
            <IonItem>
              <IonLabel className="ion-text-wrap">
                <p>{opisStatusu[status]}</p>
                {error && <p className="blad">{error}</p>}
              </IonLabel>
            </IonItem>
            {token && (
              <IonItem>
                <IonLabel className="ion-text-wrap">
                  <IonNote>Token urządzenia (do wysyłki testowej z konsoli Firebase)</IonNote>
                  <p className="uid">{token}</p>
                </IonLabel>
              </IonItem>
            )}
            <IonItem>
              <IonButton expand="block" fill="outline" onClick={enable}>
                <IonIcon slot="start" icon={notificationsOutline} />
                Włącz powiadomienia
              </IonButton>
            </IonItem>
          </IonList>

          <div className="ion-padding">
            <IonButton expand="block" color="medium" onClick={() => signOut(auth)}>
              <IonIcon slot="start" icon={logOutOutline} />
              Wyloguj się
            </IonButton>
          </div>
        </div>

        <IonToast isOpen={lastMessage !== undefined} message={lastMessage} duration={4000} />
      </IonContent>
    </IonPage>
  );
};

export default Account;
