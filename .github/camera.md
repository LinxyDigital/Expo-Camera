Documentação oficial das bibliotecas `expo-media-library` e `expo-camera` (SDK 54+), segue o guia direto e funcional para implementação.

> **Consulte a documentação oficial antes de implementar:**
>
> - [expo-media-library (GitHub)](https://github.com/expo/expo/tree/sdk-54/packages/expo-media-library)
> - [expo-media-library (Docs)](https://docs.expo.dev/versions/latest/sdk/media-library/)
> - [expo-camera (Docs)](https://docs.expo.dev/versions/latest/sdk/camera/)
> - [expo-camera (GitHub)](https://github.com/expo/expo/tree/sdk-54/packages/expo-camera)

### 1. Instalação

Execute no terminal:

```bash
npx expo install expo-camera expo-media-library

```

### 2. Configuração (`app.json`)

Adicione os plugins para configurar as permissões nativas automaticamente (necessário para *Continuous Native Generation* ou *Prebuild*).

```json
{
  "expo": {
    "plugins": [
      [
        "expo-camera",
        {
          "cameraPermission": "Permitir acesso à câmera para tirar fotos."
        }
      ],
      [
        "expo-media-library",
        {
          "photosPermission": "Permitir acesso às fotos para salvar imagens.",
          "savePhotosPermission": "Permitir salvar fotos no álbum.",
          "isAccessMediaLocationEnabled": true
        }
      ]
    ]
  }
}

```

### 3. Implementação (TypeScript)

O código abaixo implementa a câmera, captura a foto e gerencia a lógica de salvar ou criar o álbum automaticamente.

**Arquivo: `App.tsx**`

```tsx
import { useState, useRef } from 'react';
import { Button, StyleSheet, Text, View, Alert } from 'react-native';
import { CameraView, useCameraPermissions, CameraType } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';

export default function App() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const cameraRef = useRef<CameraView>(null);

  if (!cameraPermission || !mediaPermission) {
    return <View />;
  }

  if (!cameraPermission.granted || !mediaPermission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Permissões de câmera e galeria necessárias</Text>
        <Button onPress={requestCameraPermission} title="Permitir Câmera" />
        <Button onPress={requestMediaPermission} title="Permitir Galeria" />
      </View>
    );
  }

  const takePictureAndSave = async () => {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePictureAsync();
      
      if (photo?.uri) {
        await saveToAlbum(photo.uri, "MeuAlbumApp");
        Alert.alert("Sucesso", "Foto salva no álbum!");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Falha ao tirar ou salvar a foto.");
    }
  };

  const saveToAlbum = async (uri: string, albumName: string) => {
    // 1. Cria o asset no media library
    const asset = await MediaLibrary.createAssetAsync(uri);

    // 2. Verifica se o álbum já existe
    const album = await MediaLibrary.getAlbumAsync(albumName);

    if (album) {
      // 3a. Adiciona ao álbum existente
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
    } else {
      // 3b. Cria o álbum com o asset inicial (Android exige um asset para criar álbum)
      await MediaLibrary.createAlbumAsync(albumName, asset, false);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
        <View style={styles.buttonContainer}>
          <Button title="Tirar Foto" onPress={takePictureAndSave} />
          <Button 
            title="Virar Câmera" 
            onPress={() => setFacing(current => (current === 'back' ? 'front' : 'back'))} 
          />
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'transparent',
    margin: 64,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
});

```

### Pontos de Atenção (Best Practices)

1. **Android e Álbuns Vazios**: No Android, não é possível criar um álbum vazio. O método `createAlbumAsync` exige um `asset` inicial obrigatoriamente. O código acima trata isso verificando a existência do álbum antes.
2. **`CameraView` Ref**: O método `takePictureAsync` não é estático; ele deve ser chamado através da `ref` do componente `CameraView`.
3. **Permissões**: Sempre verifique `status.granted` antes de tentar acessar o hardware ou a galeria para evitar crashes.
4. **Assincronismo**: Todas as operações de I/O (câmera e disco) são assíncronas; utilize `async/await` e blocos `try/catch` para tratamento de erros.


