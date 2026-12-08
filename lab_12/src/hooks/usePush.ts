import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { arrayUnion, doc, setDoc } from 'firebase/firestore';
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import { useCallback, useEffect, useRef, useState } from 'react';

import { app, db, firebaseConfig, vapidKey } from '../firebase';
import { opisBledu } from '../lib/errors';

export type PushStatus = 'nieznany' | 'wlaczone' | 'odmowa' | 'brak-wsparcia' | 'blad';

export type PushApi = {
  status: PushStatus;
  token?: string;
  error?: string;
  lastMessage?: string;
  enable: () => Promise<void>;
};

export function usePush(uid: string | undefined): PushApi {
  const [status, setStatus] = useState<PushStatus>('nieznany');
  const [token, setToken] = useState<string>();
  const [error, setError] = useState<string>();
  const [lastMessage, setLastMessage] = useState<string>();
  const uidRef = useRef(uid);

  useEffect(() => {
    uidRef.current = uid;
  }, [uid]);

  const zapiszToken = useCallback(async (nowyToken: string, platforma: string) => {
    setToken(nowyToken);
    setStatus('wlaczone');
    const biezacyUid = uidRef.current;
    if (!biezacyUid) {
      return;
    }
    await setDoc(
      doc(db, 'users', biezacyUid),
      { tokens: arrayUnion(nowyToken), platform: platforma, updatedAt: new Date().toISOString() },
      { merge: true },
    );
  }, []);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      const listener = PushNotifications.addListener('pushNotificationReceived', (powiadomienie) => {
        setLastMessage(powiadomienie.title ?? powiadomienie.body ?? 'Nowe powiadomienie');
      });
      return () => {
        listener.then((handle) => handle.remove());
      };
    }
    let odsubskrybuj: (() => void) | undefined;
    isSupported().then((wspierane) => {
      if (!wspierane) {
        return;
      }
      odsubskrybuj = onMessage(getMessaging(app), (payload) => {
        setLastMessage(payload.notification?.title ?? payload.notification?.body ?? 'Nowe powiadomienie');
      });
    });
    return () => odsubskrybuj?.();
  }, []);

  const enable = useCallback(async () => {
    setError(undefined);
    try {
      if (Capacitor.isNativePlatform()) {
        const zgoda = await PushNotifications.requestPermissions();
        if (zgoda.receive !== 'granted') {
          setStatus('odmowa');
          return;
        }
        const listener = await PushNotifications.addListener('registration', (nowy) => {
          zapiszToken(nowy.value, 'android');
          listener.remove();
        });
        await PushNotifications.register();
        return;
      }

      if (typeof Notification === 'undefined') {
        setStatus('brak-wsparcia');
        return;
      }
      const zgoda = await Notification.requestPermission();
      if (zgoda !== 'granted') {
        setStatus('odmowa');
        return;
      }
      if (!(await isSupported())) {
        setStatus('brak-wsparcia');
        return;
      }
      const parametry = new URLSearchParams(firebaseConfig as unknown as Record<string, string>);
      const registration = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${parametry}`, {
        scope: '/firebase-cloud-messaging-push-scope/',
      });
      const nowyToken = await getToken(getMessaging(app), {
        vapidKey,
        serviceWorkerRegistration: registration,
      });
      await zapiszToken(nowyToken, 'web');
    } catch (err) {
      setStatus('blad');
      setError(opisBledu(err));
    }
  }, [zapiszToken]);

  return { status, token, error, lastMessage, enable };
}
