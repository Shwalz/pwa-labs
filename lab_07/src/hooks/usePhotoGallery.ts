import { Camera, CameraResultType, CameraSource, type Photo } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Geolocation } from '@capacitor/geolocation';
import { Preferences } from '@capacitor/preferences';
import { isPlatform } from '@ionic/react';
import { useEffect, useState } from 'react';

export type UserPhoto = {
  filepath: string;
  webviewPath?: string;
  lat?: number;
  lon?: number;
  temp?: number;
};

const PHOTO_STORAGE = 'photos';

export type PhotoGallery = {
  photos: UserPhoto[];
  takePhoto: () => Promise<void>;
  deletePhoto: (photo: UserPhoto) => Promise<void>;
};

export function usePhotoGallery(): PhotoGallery {
  const [photos, setPhotos] = useState<UserPhoto[]>([]);

  useEffect(() => {
    const loadSaved = async () => {
      const { value } = await Preferences.get({ key: PHOTO_STORAGE });
      const photosInStorage: UserPhoto[] = value ? JSON.parse(value) : [];
      if (!isPlatform('hybrid')) {
        for (const photo of photosInStorage) {
          const file = await Filesystem.readFile({ path: photo.filepath, directory: Directory.Data });
          photo.webviewPath = `data:image/jpeg;base64,${file.data}`;
        }
      }
      setPhotos(photosInStorage);
    };
    loadSaved();
  }, []);

  const savePicture = async (photo: Photo, fileName: string): Promise<UserPhoto> => {
    let base64Data: string;
    if (isPlatform('hybrid')) {
      const file = await Filesystem.readFile({ path: photo.path! });
      base64Data = file.data as string;
    } else {
      base64Data = await base64FromPath(photo.webPath!);
    }
    const savedFile = await Filesystem.writeFile({
      path: fileName,
      data: base64Data,
      directory: Directory.Data,
    });
    if (isPlatform('hybrid')) {
      return { filepath: savedFile.uri, webviewPath: Capacitor.convertFileSrc(savedFile.uri) };
    }
    return { filepath: fileName, webviewPath: photo.webPath };
  };

  const getPlace = async (): Promise<Partial<UserPhoto>> => {
    try {
      const position = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 20000 });
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m`,
        );
        const data = await response.json();
        return { lat, lon, temp: data.current.temperature_2m };
      } catch {
        return { lat, lon };
      }
    } catch {
      return {};
    }
  };

  const takePhoto = async () => {
    const photo = await Camera.getPhoto({
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
      quality: 100,
    });
    const fileName = Date.now() + '.jpeg';
    const savedPhoto = await savePicture(photo, fileName);
    const place = await getPlace();
    const newPhotos = [{ ...savedPhoto, ...place }, ...photos];
    setPhotos(newPhotos);
    Preferences.set({ key: PHOTO_STORAGE, value: JSON.stringify(newPhotos) });
  };

  const deletePhoto = async (photo: UserPhoto) => {
    const newPhotos = photos.filter((p) => p.filepath !== photo.filepath);
    setPhotos(newPhotos);
    await Preferences.set({ key: PHOTO_STORAGE, value: JSON.stringify(newPhotos) });
    const path = isPlatform('hybrid') ? photo.filepath.substring(photo.filepath.lastIndexOf('/') + 1) : photo.filepath;
    await Filesystem.deleteFile({ path, directory: Directory.Data });
  };

  return { photos, takePhoto, deletePhoto };
}

export async function base64FromPath(path: string): Promise<string> {
  const response = await fetch(path);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject('method did not return a string');
      }
    };
    reader.readAsDataURL(blob);
  });
}
