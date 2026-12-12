import {Platform} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {Directory, File} from 'expo-file-system';
import {requestMediaPermission} from '../src/features/favourites/mediaPermissions';
import {
  deleteStoredPhoto,
  persistPickedPhoto,
  resolvePhotoExtension,
} from '../src/features/favourites/photoStorageService';

describe('mediaPermissions', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns granted when camera permission is approved', async () => {
    (ImagePicker.requestCameraPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: true,
      canAskAgain: true,
      status: 'granted',
    });

    const outcome = await requestMediaPermission('camera');
    expect(outcome).toEqual({status: 'granted'});
  });

  it('returns denied_retryable when gallery access is denied with canAskAgain=true', async () => {
    (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
      canAskAgain: true,
      status: 'denied',
    });

    const outcome = await requestMediaPermission('gallery');
    expect(outcome.status).toBe('denied_retryable');
  });

  it('returns denied_permanent when camera access is denied with canAskAgain=false', async () => {
    (ImagePicker.requestCameraPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
      canAskAgain: false,
      status: 'denied',
    });

    const outcome = await requestMediaPermission('camera');
    expect(outcome.status).toBe('denied_permanent');
  });
});

describe('photoStorageService', () => {
  const originalOS = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', {value: originalOS, configurable: true});
    jest.clearAllMocks();
  });

  it('resolves extensions from URIs or MIME types with .jpg fallback', () => {
    expect(resolvePhotoExtension('file:///tmp/pic.PNG?v=1')).toBe('.png');
    expect(resolvePhotoExtension('content://media/external/images/42', 'image/webp')).toBe(
      '.webp',
    );
    expect(resolvePhotoExtension('content://media/external/images/42')).toBe('.jpg');
  });

  it('copies picked photos into astrolog_photos/ on native platforms', async () => {
    Object.defineProperty(Platform, 'OS', {value: 'ios', configurable: true});

    const savedUri = await persistPickedPhoto(
      'file:///mock/cache/temp-photo.jpg',
      42,
      'image/jpeg',
    );

    expect(Directory).toHaveBeenCalled();
    expect(savedUri).toContain('astrolog_photos');
    expect(savedUri).toContain('article_42_');
    expect(savedUri.endsWith('.jpg')).toBe(true);

    const sourceFileMock = (File as unknown as jest.Mock).mock.results[0]?.value as {
      copy: jest.Mock;
    };
    expect(sourceFileMock.copy).toHaveBeenCalledTimes(1);
  });

  it('deletes only files residing inside astrolog_photos/', async () => {
    Object.defineProperty(Platform, 'OS', {value: 'android', configurable: true});

    // External path should be ignored safely
    await deleteStoredPhoto('file:///external/camera/DCIM_001.jpg');
    expect(File).not.toHaveBeenCalled();

    // App-managed photo should be deleted
    await deleteStoredPhoto('file:///mock/documents/astrolog_photos/article_42_123.jpg');
    expect(File).toHaveBeenCalledWith(
      'file:///mock/documents/astrolog_photos/article_42_123.jpg',
    );
    const deletedFileMock = (File as unknown as jest.Mock).mock.results[0]?.value as {
      delete: jest.Mock;
    };
    expect(deletedFileMock.delete).toHaveBeenCalledTimes(1);
  });
});
