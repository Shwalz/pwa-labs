import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useState } from 'react';

import { dzisiaj, KATEGORIE, type Expense, type ExpenseInput } from '../lib/types';

type Props = {
  expense?: Expense;
  onClose: () => void;
  onSave: (input: ExpenseInput) => Promise<void>;
};

const ExpenseModal: React.FC<Props> = ({ expense, onClose, onSave }) => {
  const [title, setTitle] = useState(expense?.title ?? '');
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '');
  const [category, setCategory] = useState<string>(expense?.category ?? KATEGORIE[0]);
  const [date, setDate] = useState(expense?.date ?? dzisiaj());
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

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
    setSaving(true);
    try {
      await onSave({ title: title.trim(), amount: Math.round(kwota * 100) / 100, category, date });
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
          <IonTitle>{expense ? 'Edycja wydatku' : 'Nowy wydatek'}</IonTitle>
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
              placeholder="np. zakupy w Biedronce"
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

export default ExpenseModal;
