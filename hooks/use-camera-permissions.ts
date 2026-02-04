import { useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { useEffect, useState } from 'react';

interface CameraPermissionsState {
  cameraGranted: boolean;
  mediaGranted: boolean;
  isLoading: boolean;
  requestCameraPermission: () => Promise<void>;
  requestMediaPermission: () => Promise<void>;
  requestAllPermissions: () => Promise<void>;
}

export function useCameraAndMediaPermissions(): CameraPermissionsState {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (cameraPermission && mediaPermission) {
      setIsLoading(false);
    }
  }, [cameraPermission, mediaPermission]);

  const handleRequestCameraPermission = async () => {
    await requestCameraPermission();
  };

  const handleRequestMediaPermission = async () => {
    await requestMediaPermission();
  };

  const requestAllPermissions = async () => {
    setIsLoading(true);
    await Promise.all([
      requestCameraPermission(),
      requestMediaPermission(),
    ]);
    setIsLoading(false);
  };

  return {
    cameraGranted: cameraPermission?.granted ?? false,
    mediaGranted: mediaPermission?.granted ?? false,
    isLoading,
    requestCameraPermission: handleRequestCameraPermission,
    requestMediaPermission: handleRequestMediaPermission,
    requestAllPermissions,
  };
}
