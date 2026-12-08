import {
  IonApp,
  IonContent,
  IonIcon,
  IonLabel,
  IonPage,
  IonRouterOutlet,
  IonSpinner,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { personCircleOutline, peopleOutline, walletOutline } from 'ionicons/icons';
import { Navigate, Route } from 'react-router-dom';

import AuthProvider from './auth/AuthProvider';
import { useAuth } from './auth/authContext';
import Account from './pages/Account';
import GroupDetail from './pages/GroupDetail';
import Groups from './pages/Groups';
import Login from './pages/Login';
import Personal from './pages/Personal';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/palettes/dark.system.css';

setupIonicReact();

const Zakladki: React.FC = () => (
  <IonTabs>
    <IonRouterOutlet>
      <Route path="/osobiste" element={<Personal />} />
      <Route path="/grupy" element={<Groups />} />
      <Route path="/grupy/:groupId" element={<GroupDetail />} />
      <Route path="/konto" element={<Account />} />
      <Route path="*" element={<Navigate to="/osobiste" replace />} />
    </IonRouterOutlet>
    <IonTabBar slot="bottom">
      <IonTabButton tab="osobiste" href="/osobiste">
        <IonIcon aria-hidden="true" icon={walletOutline} />
        <IonLabel>Osobiste</IonLabel>
      </IonTabButton>
      <IonTabButton tab="grupy" href="/grupy">
        <IonIcon aria-hidden="true" icon={peopleOutline} />
        <IonLabel>Grupy</IonLabel>
      </IonTabButton>
      <IonTabButton tab="konto" href="/konto">
        <IonIcon aria-hidden="true" icon={personCircleOutline} />
        <IonLabel>Konto</IonLabel>
      </IonTabButton>
    </IonTabBar>
  </IonTabs>
);

const Trasy: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <IonPage>
        <IonContent className="ion-padding ion-text-center">
          <IonSpinner name="dots" />
        </IonContent>
      </IonPage>
    );
  }

  if (!user) {
    return (
      <IonRouterOutlet>
        <Route path="*" element={<Login />} />
      </IonRouterOutlet>
    );
  }

  return <Zakladki />;
};

const App: React.FC = () => (
  <IonApp>
    <AuthProvider>
      <IonReactRouter>
        <Trasy />
      </IonReactRouter>
    </AuthProvider>
  </IonApp>
);

export default App;
