import {
  IonActionSheet,
  IonCol,
  IonContent,
  IonFab,
  IonFabButton,
  IonGrid,
  IonHeader,
  IonIcon,
  IonPage,
  IonRow,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { camera } from 'ionicons/icons';
import { useState } from 'react';

import { usePhotoGallery, type UserPhoto } from '../hooks/usePhotoGallery';
import './Tab2.css';

const Tab2: React.FC = () => {
  const { photos, takePhoto, deletePhoto } = usePhotoGallery();
  const [photoToDelete, setPhotoToDelete] = useState<UserPhoto>();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Galeria</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Galeria</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonGrid>
          <IonRow>
            {photos.map((photo) => (
              <IonCol size="6" key={photo.filepath}>
                <img src={photo.webviewPath} alt="" loading="lazy" onClick={() => setPhotoToDelete(photo)} />
                {photo.lat !== undefined && photo.lon !== undefined && (
                  <p className="opis">
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${photo.lat}&mlon=${photo.lon}&zoom=15`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {photo.lat.toFixed(4)}, {photo.lon.toFixed(4)}
                    </a>
                    {photo.temp !== undefined && ` · ${photo.temp} °C`}
                  </p>
                )}
              </IonCol>
            ))}
          </IonRow>
        </IonGrid>
        <IonFab vertical="bottom" horizontal="center" slot="fixed">
          <IonFabButton onClick={() => takePhoto()}>
            <IonIcon icon={camera} />
          </IonFabButton>
        </IonFab>
        <IonActionSheet
          isOpen={photoToDelete !== undefined}
          buttons={[
            {
              text: 'Usuń',
              role: 'destructive',
              handler: () => {
                if (photoToDelete) {
                  deletePhoto(photoToDelete);
                }
              },
            },
            { text: 'Anuluj', role: 'cancel' },
          ]}
          onDidDismiss={() => setPhotoToDelete(undefined)}
        />
      </IonContent>
    </IonPage>
  );
};

export default Tab2;
