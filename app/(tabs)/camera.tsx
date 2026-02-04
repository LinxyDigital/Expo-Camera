import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCameraAndMediaPermissions } from '@/hooks/use-camera-permissions';
import { MediaLibraryService } from '@/Services/media-library.service';
import { CameraType, CameraView } from 'expo-camera';
import { useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

export default function CameraScreen() {
  const {
    cameraGranted,
    mediaGranted,
    isLoading,
    requestAllPermissions,
  } = useCameraAndMediaPermissions();

  const [facing, setFacing] = useState<CameraType>('back');
  const cameraRef = useRef<CameraView>(null);

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Carregando...</ThemedText>
      </ThemedView>
    );
  }

  if (!cameraGranted || !mediaGranted) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.message}>
          Permissões de câmera e galeria necessárias
        </ThemedText>
        <ThemedText 
          style={styles.button}
          onPress={requestAllPermissions}
        >
          Permitir Acesso
        </ThemedText>
      </ThemedView>
    );
  }

  const takePictureAndSave = async () => {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePictureAsync();

      if (photo?.uri) {
        await MediaLibraryService.saveToAlbum(photo.uri, 'PrintBlue');
        Alert.alert('Sucesso', 'Foto salva no álbum PrintBlue!');
      }
    } catch (error) {
      console.error('Erro ao tirar ou salvar foto:', error);
      Alert.alert('Erro', 'Falha ao tirar ou salvar a foto.');
    }
  };

  const toggleCameraFacing = () => {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  return (
    <ThemedView style={styles.container}>
      <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
        <View style={styles.buttonContainer}>
          <ThemedText 
            style={styles.captureButton}
            onPress={takePictureAndSave}
          >
            Tirar Foto
          </ThemedText>
          <ThemedText 
            style={styles.flipButton}
            onPress={toggleCameraFacing}
          >
            Virar
          </ThemedText>
        </View>
      </CameraView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 16,
  },
  button: {
    textAlign: 'center',
    padding: 12,
    fontSize: 16,
    fontWeight: '600',
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'transparent',
    margin: 32,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  captureButton: {
    padding: 16,
    fontSize: 16,
    fontWeight: 'bold',
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  flipButton: {
    padding: 16,
    fontSize: 16,
    fontWeight: 'bold',
    backgroundColor: '#fff',
    borderRadius: 8,
  },
});
