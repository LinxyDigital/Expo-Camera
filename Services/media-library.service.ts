import * as MediaLibrary from 'expo-media-library';

export class MediaLibraryService {
  static async saveToAlbum(
    uri: string,
    albumName: string
  ): Promise<MediaLibrary.Asset> {
    const asset = await MediaLibrary.createAssetAsync(uri);
    const album = await MediaLibrary.getAlbumAsync(albumName);

    if (album) {
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
    } else {
      await MediaLibrary.createAlbumAsync(albumName, asset, false);
    }

    return asset;
  }

  static async getAlbum(albumName: string): Promise<MediaLibrary.Album | null> {
    return await MediaLibrary.getAlbumAsync(albumName);
  }

  static async createAsset(uri: string): Promise<MediaLibrary.Asset> {
    return await MediaLibrary.createAssetAsync(uri);
  }
}
