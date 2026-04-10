import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem('auth_token');
}

export async function setToken(token: string): Promise<void> {
  await AsyncStorage.setItem('auth_token', token);
}

export async function clearToken(): Promise<void> {
  await AsyncStorage.removeItem('auth_token');
  await AsyncStorage.removeItem('user_data');
}

export async function api(path: string, options: RequestInit = {}): Promise<any> {
  const token = await getToken();
  const headers: any = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}/api${path}`, { ...options, headers });
  if (res.status === 401) {
    await clearToken();
    throw new Error('Unauthorized');
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(typeof err.detail === 'string' ? err.detail : JSON.stringify(err.detail));
  }
  return res.json();
}

export async function saveUserData(user: any): Promise<void> {
  await AsyncStorage.setItem('user_data', JSON.stringify(user));
}

export async function getUserData(): Promise<any> {
  const data = await AsyncStorage.getItem('user_data');
  return data ? JSON.parse(data) : null;
}
