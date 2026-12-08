import {
  IonAlert,
  IonBadge,
  IonCol,
  IonContent,
  IonFab,
  IonFabButton,
  IonGrid,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonRow,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { add, createOutline, trashOutline } from 'ionicons/icons';
import { useMemo, useState } from 'react';

import { useAuth } from '../auth/authContext';
import ExpenseModal from '../components/ExpenseModal';
import { useExpenses } from '../hooks/useExpenses';
import { zlote, type Expense } from '../lib/types';
import './Lista.css';

const Personal: React.FC = () => {
  const { user } = useAuth();
  const { expenses, loading, error, addExpense, updateExpense, removeExpense } = useExpenses(user?.uid);
  const [modal, setModal] = useState<{ open: boolean; expense?: Expense }>({ open: false });
  const [doUsuniecia, setDoUsuniecia] = useState<Expense>();

  const suma = useMemo(() => expenses.reduce((total, e) => total + e.amount, 0), [expenses]);
  const biezacyMiesiac = useMemo(() => {
    const prefix = new Date().toISOString().slice(0, 7);
    return expenses.filter((e) => e.date.startsWith(prefix)).reduce((total, e) => total + e.amount, 0);
  }, [expenses]);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Osobiste</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Osobiste</IonTitle>
          </IonToolbar>
        </IonHeader>

        <div className="tresc">
          <IonGrid>
            <IonRow>
              <IonCol size="6">
                <div className="kafelek">
                  <IonNote>Ten miesiąc</IonNote>
                  <strong>{zlote(biezacyMiesiac)}</strong>
                </div>
              </IonCol>
              <IonCol size="6">
                <div className="kafelek">
                  <IonNote>Razem</IonNote>
                  <strong>{zlote(suma)}</strong>
                </div>
              </IonCol>
            </IonRow>
          </IonGrid>

          {loading && <IonSpinner className="ion-margin" name="dots" />}
          {error && (
            <IonNote color="danger">
              <p className="ion-padding">{error}</p>
            </IonNote>
          )}
          {!loading && expenses.length === 0 && (
            <IonNote>
              <p className="ion-padding">Brak wydatków. Dodaj pierwszy przyciskiem +.</p>
            </IonNote>
          )}

          <IonList>
            {expenses.map((expense) => (
              <IonItemSliding key={expense.id}>
                <IonItem>
                  <IonLabel>
                    <h2>{expense.title}</h2>
                    <p>
                      {expense.date} · <IonBadge color="medium">{expense.category}</IonBadge>
                    </p>
                  </IonLabel>
                  <IonNote slot="end">{zlote(expense.amount)}</IonNote>
                </IonItem>
                <IonItemOptions slot="end">
                  <IonItemOption onClick={() => setModal({ open: true, expense })}>
                    <IonIcon slot="icon-only" icon={createOutline} />
                  </IonItemOption>
                  <IonItemOption color="danger" onClick={() => setDoUsuniecia(expense)}>
                    <IonIcon slot="icon-only" icon={trashOutline} />
                  </IonItemOption>
                </IonItemOptions>
              </IonItemSliding>
            ))}
          </IonList>
        </div>

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={() => setModal({ open: true })}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

        {modal.open && (
          <ExpenseModal
            expense={modal.expense}
            onClose={() => setModal({ open: false })}
            onSave={async (input) => {
              if (modal.expense) {
                await updateExpense(modal.expense.id, input);
              } else {
                await addExpense(input);
              }
            }}
          />
        )}

        <IonAlert
          isOpen={doUsuniecia !== undefined}
          header="Usunąć wydatek?"
          message={doUsuniecia?.title}
          buttons={[
            { text: 'Anuluj', role: 'cancel' },
            {
              text: 'Usuń',
              role: 'destructive',
              handler: () => {
                if (doUsuniecia) {
                  removeExpense(doUsuniecia.id);
                }
              },
            },
          ]}
          onDidDismiss={() => setDoUsuniecia(undefined)}
        />
      </IonContent>
    </IonPage>
  );
};

export default Personal;
