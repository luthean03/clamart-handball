import { hasPermission, requestPermission } from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform } from 'react-native';
import { demanderAutorisation, lireAutorisation } from './fcm';

jest.unmock('./fcm');
jest.mock('@react-native-firebase/app', () => ({ getApp: jest.fn() }));
jest.mock('@react-native-firebase/messaging', () => ({
  getMessaging: jest.fn(),
  hasPermission: jest.fn(),
  requestPermission: jest.fn(),
}));

beforeEach(() => jest.clearAllMocks());

const os = (nom: 'ios' | 'android', version: number | string) => {
  Object.defineProperty(Platform, 'OS', { value: nom, configurable: true });
  Object.defineProperty(Platform, 'Version', { value: version, configurable: true });
};

// Statuts iOS de Firebase : -1 pas encore demandé, 0 refusé, 1 accordé, 2 provisoire, 3 éphémère.
describe('iOS : autorisation demandée à Firebase (sans elle, iOS n’affiche aucune notification)', () => {
  beforeEach(() => os('ios', '18.0'));

  test.each([[-1, 'inconnue'], [0, 'refusee'], [1, 'accordee'], [2, 'accordee'], [3, 'accordee']])(
    'lecture : statut %d → %s', async (statut, attendu) => {
      jest.mocked(hasPermission).mockResolvedValueOnce(statut as never);
      await expect(lireAutorisation()).resolves.toBe(attendu);
    });

  test.each([[0, 'refusee'], [1, 'accordee'], [2, 'accordee']])('demande : statut %d → %s', async (statut, attendu) => {
    jest.mocked(requestPermission).mockResolvedValueOnce(statut as never);
    await expect(demanderAutorisation()).resolves.toBe(attendu);
    expect(requestPermission).toHaveBeenCalled();
  });
});

describe('Android', () => {
  test('avant Android 13 : rien à demander', async () => {
    os('android', 32);
    await expect(lireAutorisation()).resolves.toBe('accordee');
    await expect(demanderAutorisation()).resolves.toBe('accordee');
  });

  test('Android 13 et plus : permission POST_NOTIFICATIONS, pas Firebase', async () => {
    os('android', 33);
    jest.spyOn(PermissionsAndroid, 'request').mockResolvedValueOnce(PermissionsAndroid.RESULTS.DENIED);
    await expect(demanderAutorisation()).resolves.toBe('refusee');
    expect(requestPermission).not.toHaveBeenCalled();
  });
});
