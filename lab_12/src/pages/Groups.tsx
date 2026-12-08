import {
  IonAlert,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import { add, enterOutline, peopleOutline } from 'ionicons/icons';
import { useState } from 'react';

import { useAuth } from '../auth/authContext';
import { useGroups } from '../hooks/useGroups';
import './Lista.css';

const Groups: React.FC = () => {
  const { user } = useAuth();
  const { groups, loading, error, createGroup, joinGroup } = useGroups(user?.uid, user?.email ?? undefined);
  const [nowaGrupa, setNowaGrupa] = useState(false);
  const [dolaczanie, setDolaczanie] = useState(false);
  const [komunikat, setKomunikat] = useState<string>();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Grupy</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => setDolaczanie(true)}>
              <IonIcon slot="start" icon={enterOutline} />
              Dołącz
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Grupy</IonTitle>
          </IonToolbar>
        </IonHeader>

        <div className="tresc">
          {loading && <IonSpinner className="ion-margin" name="dots" />}
          {error && (
            <IonNote color="danger">
              <p className="ion-padding">{error}</p>
            </IonNote>
          )}
          {!loading && groups.length === 0 && (
            <IonNote>
              <p className="ion-padding">
                Nie należysz jeszcze do żadnej grupy. Utwórz ją przyciskiem + albo dołącz do istniejącej, wpisując kod
                od współlokatora.
              </p>
            </IonNote>
          )}
          <IonList>
            {groups.map((group) => (
              <IonItem key={group.id} button routerLink={`/grupy/${group.id}`}>
                <IonIcon slot="start" icon={peopleOutline} />
                <IonLabel>
                  <h2>{group.name}</h2>
                  <p>
                    {group.members.length} {group.members.length === 1 ? 'osoba' : 'osoby'} · kod {group.code}
                  </p>
                </IonLabel>
                {group.ownerId === user?.uid && <IonBadge color="medium">założyciel</IonBadge>}
              </IonItem>
            ))}
          </IonList>
        </div>

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={() => setNowaGrupa(true)}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

        <IonAlert
          isOpen={nowaGrupa}
          header="Nowa grupa"
          message="Np. Mieszkanie Kwiatowa albo Wyjazd w Tatry."
          inputs={[{ name: 'name', placeholder: 'Nazwa grupy' }]}
          buttons={[
            { text: 'Anuluj', role: 'cancel' },
            {
              text: 'Utwórz',
              handler: async (dane: { name?: string }) => {
                const name = (dane.name ?? '').trim();
                if (name.length === 0) {
                  return;
                }
                try {
                  await createGroup(name);
                  setKomunikat('Grupa utworzona. Kod dołączenia znajdziesz na liście.');
                } catch (err) {
                  setKomunikat(err instanceof Error ? err.message : 'Nie udało się utworzyć grupy.');
                }
              },
            },
          ]}
          onDidDismiss={() => setNowaGrupa(false)}
        />

        <IonAlert
          isOpen={dolaczanie}
          header="Dołącz do grupy"
          message="Wpisz 6-znakowy kod od osoby, która utworzyła grupę."
          inputs={[{ name: 'code', placeholder: 'KOD' }]}
          buttons={[
            { text: 'Anuluj', role: 'cancel' },
            {
              text: 'Dołącz',
              handler: async (dane: { code?: string }) => {
                try {
                  await joinGroup(dane.code ?? '');
                  setKomunikat('Dołączono do grupy.');
                } catch (err) {
                  setKomunikat(err instanceof Error ? err.message : 'Nie udało się dołączyć.');
                }
              },
            },
          ]}
          onDidDismiss={() => setDolaczanie(false)}
        />

        <IonToast
          isOpen={komunikat !== undefined}
          message={komunikat}
          duration={2500}
          onDidDismiss={() => setKomunikat(undefined)}
        />
      </IonContent>
    </IonPage>
  );
};

export default Groups;
