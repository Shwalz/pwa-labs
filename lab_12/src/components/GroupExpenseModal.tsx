import {
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonItemDivider,
  IonLabel,
  IonList,
  IonModal,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useState } from 'react';

import type { GroupExpense } from '../lib/balance';
import { dzisiaj, KATEGORIE, nazwaOsoby, type Group, type GroupExpenseInput } from '../lib/types';

type Props = {
  group: Group;
  expense?: GroupExpense;
  defaultPayerId: string;
  onClose: () => void;
  onSave: (input: GroupExpenseInput) => Promise<void>;
};

const GroupExpenseModal: React.FC<Props> = ({ group, expense, defaultPayerId, onClose, onSave }) => {
  const [title, setTitle] = useState(expense?.title ?? '');
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '');
  const [category, setCategory] = useState<string>(expense?.category ?? KATEGORIE[0]);
  const [date, setDate] = useState(expense?.date ?? dzisiaj());
  const [payerId, setPayerId] = useState(expense?.payerId ?? defaultPayerId);
  const [participants, setParticipants] = useState<string[]>(expense?.participants ?? group.members);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const przelacz = (uid: string) => {
    setParticipants((obecni) => (obecni.includes(uid) ? obecni.filter((x) => x !== uid) : [...obecni, uid]));
  };

  const zapisz = async () => {
    const kwota = Number(amount.replace(',', '.'));
    if (title.trim().length === 0) {
      setError('Podaj nazwę wydatku.');
      return;
    }
    if (!Number.isFinite(kwota) || kwota <= 0) {
      setError('Kwota musi być liczbą większą od zera.');
      return;
    }
    if (participants.length === 0) {
      setError('Zaznacz przynajmniej jedną osobę, która korzysta z wydatku.');
      return;
    }
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        amount: Math.round(kwota * 100) / 100,
        category,
        date,
        payerId,
        participants,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się zapisać.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <IonModal isOpen onDidDismiss={onClose}>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{expense ? 'Edycja wydatku' : 'Wydatek grupowy'}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>Anuluj</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonList>
          <IonItem>
            <IonInput
              label="Nazwa"
              labelPlacement="stacked"
              value={title}
              onIonInput={(e) => setTitle(e.detail.value ?? '')}
              placeholder="np. paliwo na wyjazd"
            />
          </IonItem>
          <IonItem>
            <IonInput
              label="Kwota (zł)"
              labelPlacement="stacked"
              type="number"
              inputmode="decimal"
              value={amount}
              onIonInput={(e) => setAmount(e.detail.value ?? '')}
              placeholder="0.00"
            />
          </IonItem>
          <IonItem>
            <IonSelect
              label="Kategoria"
              labelPlacement="stacked"
              value={category}
              onIonChange={(e) => setCategory(e.detail.value)}
            >
              {KATEGORIE.map((nazwa) => (
                <IonSelectOption key={nazwa} value={nazwa}>
                  {nazwa}
                </IonSelectOption>
              ))}
            </IonSelect>
          </IonItem>
          <IonItem>
            <IonInput
              label="Data"
              labelPlacement="stacked"
              type="date"
              value={date}
              onIonInput={(e) => setDate(e.detail.value ?? dzisiaj())}
            />
          </IonItem>
          <IonItem>
            <IonSelect
              label="Kto zapłacił"
              labelPlacement="stacked"
              value={payerId}
              onIonChange={(e) => setPayerId(e.detail.value)}
            >
              {group.members.map((uid) => (
                <IonSelectOption key={uid} value={uid}>
                  {nazwaOsoby(group, uid)}
                </IonSelectOption>
              ))}
            </IonSelect>
          </IonItem>
          <IonItemDivider>
            <IonLabel>Dzielone między</IonLabel>
          </IonItemDivider>
          {group.members.map((uid) => (
            <IonItem key={uid}>
              <IonCheckbox checked={participants.includes(uid)} onIonChange={() => przelacz(uid)}>
                {nazwaOsoby(group, uid)}
              </IonCheckbox>
            </IonItem>
          ))}
        </IonList>
        {error && (
          <IonLabel color="danger">
            <p className="ion-padding-start">{error}</p>
          </IonLabel>
        )}
        <IonButton expand="block" className="ion-margin-top" disabled={saving} onClick={zapisz}>
          {expense ? 'Zapisz zmiany' : 'Dodaj wydatek'}
        </IonButton>
      </IonContent>
    </IonModal>
  );
};

export default GroupExpenseModal;
