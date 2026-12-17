import auth from '@react-native-firebase/auth';
import { apiClient, ApiError } from '../src/services/api';

describe('apiClient', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    apiClient.setBaseUrl('https://api.example.com');
    jest.clearAllMocks();
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it('injects Firebase ID token and query params on GET', async () => {
    (auth as unknown as jest.Mock).mockReturnValue({
      currentUser: {
        getIdToken: jest.fn(async () => 'test-firebase-token'),
      },
    });

    globalThis.fetch = jest.fn(async () => ({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () => JSON.stringify({ ok: true }),
    })) as unknown as typeof fetch;

    const result = await apiClient.get<{ ok: boolean }>('/users', {
      params: { page: 2, active: true },
    });

    expect(result.data).toEqual({ ok: true });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'https://api.example.com/users?page=2&active=true',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-firebase-token',
        }),
      }),
    );
  });

  it('normalizes HTTP errors into ApiError', async () => {
    (auth as unknown as jest.Mock).mockReturnValue({ currentUser: null });

    globalThis.fetch = jest.fn(async () => ({
      ok: false,
      status: 404,
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () => JSON.stringify({ message: 'Item not found' }),
    })) as unknown as typeof fetch;

    await expect(
      apiClient.get('/missing', { retries: 0 }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'Item not found',
    });
  });

  it('throws MISSING_BASE_URL when calling relative endpoint unconfigured', async () => {
    apiClient.setBaseUrl('');
    await expect(apiClient.get('/health')).rejects.toBeInstanceOf(ApiError);
  });
});
