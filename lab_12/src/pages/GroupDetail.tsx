import {
  IonAlert,
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { add, arrowForwardOutline, createOutline, exitOutline, trashOutline } from 'ionicons/icons';
import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '../auth/authContext';
import GroupExpenseModal from '../components/GroupExpenseModal';
import { useGroup } from '../hooks/useGroup';
import { computeBalances, computeTransfers, type GroupExpense } from '../lib/balance';
import { nazwaOsoby, zlote } from '../lib/types';
import './Lista.css';

const GroupDetail: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { group, expenses, loading, error, addExpense, updateExpense, removeExpense, leaveGroup } = useGroup(groupId);
  const [modal, setModal] = useState<{ open: boolean; expense?: GroupExpense }>({ open: false });
  const [doUsuniecia, setDoUsuniecia] = useState<GroupExpense>();
  const [wyjscie, setWyjscie] = useState(false);

  const balances = useMemo(() => computeBalances(expenses, group?.members ?? []), [expenses, group?.members]);
  const transfers = useMemo(() => computeTransfers(balances), [balances]);
  const suma = useMemo(() => expenses.reduce((total, e) => total + e.amount, 0), [expenses]);
  const mojeSaldo = balances.find((b) => b.uid === user?.uid);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/grupy" text="Grupy" />
          </IonButtons>
          <IonTitle>{group?.name ?? 'Grupa'}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => setWyjscie(true)}>
              <IonIcon slot="icon-only" icon={exitOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <div className="tresc">
          {loading && <IonSpinner className="ion-margin" name="dots" />}
          {error && (
            <IonNote color="danger">
              <p className="ion-padding">{error}</p>
            </IonNote>
          )}

          {group && (
            <>
              <div className="kafelki ion-margin-top">
                <div className="kafelek">
                  <IonNote>Wydatki grupy</IonNote>
                  <strong>{zlote(suma)}</strong>
                </div>
                <div className="kafelek">
                  <IonNote>Twoje saldo</IonNote>
                  <strong className={(mojeSaldo?.net ?? 0) < 0 ? 'saldo-minus' : 'saldo-plus'}>
                    {zlote(mojeSaldo?.net ?? 0)}
                  </strong>
                </div>
                <div className="kafelek">
                  <IonNote>Kod dołączenia</IonNote>
                  <strong>{group.code}</strong>
                </div>
              </div>

              <div className="ion-padding">
                {group.members.map((uid) => (
                  <IonChip key={uid} outline={uid !== user?.uid}>
                    {nazwaOsoby(group, uid)}
                  </IonChip>
                ))}
              </div>

              <IonList>
                <IonListHeader>
                  <IonLabel>Kto komu ile</IonLabel>
                </IonListHeader>
                {transfers.length === 0 && (
                  <IonItem>
                    <IonLabel color="medium">Wszystko rozliczone.</IonLabel>
                  </IonItem>
                )}
                {transfers.map((transfer) => (
                  <IonItem key={`${transfer.from}-${transfer.to}`}>
                    <IonIcon slot="start" icon={arrowForwardOutline} />
                    <IonLabel>
                      <h2>
                        {nazwaOsoby(group, transfer.from)} → {nazwaOsoby(group, transfer.to)}
                      </h2>
                      <p>przelew wyrównujący salda</p>
                    </IonLabel>
                    <IonNote slot="end">{zlote(transfer.amount)}</IonNote>
                  </IonItem>
                ))}
              </IonList>

              <IonList>
                <IonListHeader>
                  <IonLabel>Kto ile wydał</IonLabel>
                </IonListHeader>
                {balances.map((balance) => (
                  <IonItem key={balance.uid}>
                    <IonLabel>
                      <h2>{nazwaOsoby(group, balance.uid)}</h2>
                      <p>
                        zapłacone {zlote(balance.paid)} · część {zlote(balance.share)}
                      </p>
                    </IonLabel>
                    <IonNote slot="end" color={balance.net < 0 ? 'danger' : 'success'}>
                      {zlote(balance.net)}
                    </IonNote>
                  </IonItem>
                ))}
              </IonList>

              <IonList>
                <IonListHeader>
                  <IonLabel>Wydatki</IonLabel>
                </IonListHeader>
                {expenses.length === 0 && (
                  <IonItem>
                    <IonLabel color="medium">Brak wydatków w tej grupie.</IonLabel>
                  </IonItem>
                )}
                {expenses.map((expense) => (
                  <IonItemSliding key={expense.id}>
                    <IonItem>
                      <IonLabel>
                        <h2>{expense.title}</h2>
                        <p>
                          {expense.date} · płatnik: {nazwaOsoby(group, expense.payerId)} · dzielone na{' '}
                          {expense.participants.length} os. · <IonBadge color="medium">{expense.category}</IonBadge>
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
            </>
          )}
        </div>

        {group && user && (
          <>
            <IonFab vertical="bottom" horizontal="end" slot="fixed">
              <IonFabButton onClick={() => setModal({ open: true })}>
                <IonIcon icon={add} />
              </IonFabButton>
            </IonFab>

            {modal.open && (
              <GroupExpenseModal
                group={group}
                expense={modal.expense}
                defaultPayerId={user.uid}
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
          </>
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

        <IonAlert
          isOpen={wyjscie}
          header="Wyjść z grupy?"
          message="Twoje wydatki zostaną w grupie, ale przestaniesz ją widzieć."
          buttons={[
            { text: 'Anuluj', role: 'cancel' },
            {
              text: 'Wyjdź',
              role: 'destructive',
              handler: async () => {
                if (user) {
                  await leaveGroup(user.uid);
                  navigate('/grupy', { replace: true });
                }
              },
            },
          ]}
          onDidDismiss={() => setWyjscie(false)}
        />
      </IonContent>
    </IonPage>
  );
};

export default GroupDetail;
