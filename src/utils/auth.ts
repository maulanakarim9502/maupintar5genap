import { STORAGE_KEYS } from '../config';

export function getSavedTeacherToken(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.TEACHER_TOKEN);
  } catch {
    return null;
  }
}

export function saveTeacherToken(token: string | null) {
  try {
    if (token) {
      sessionStorage.setItem(STORAGE_KEYS.TEACHER_TOKEN, token);
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.TEACHER_TOKEN);
    }
  } catch {
    // ignore storage errors
  }
}

export async function verifyTeacherPassword(password: string): Promise<{ ok: boolean; token?: string; error?: string }> {
  try {
    const res = await fetch('/api/auth/verify-teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (res.ok && data.ok && data.token) {
      saveTeacherToken(data.token);
      return { ok: true, token: data.token };
    }
    return { ok: false, error: data.error || 'Kata sandi guru salah.' };
  } catch {
    return { ok: false, error: 'Gagal terhubung ke server verifikasi.' };
  }
}

export async function checkTeacherSession(): Promise<boolean> {
  const token = getSavedTeacherToken();
  if (!token) return false;
  try {
    const res = await fetch('/api/auth/check', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!data.ok) {
      saveTeacherToken(null);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function logoutTeacher(): Promise<void> {
  const token = getSavedTeacherToken();
  if (token) {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // ignore
    }
  }
  saveTeacherToken(null);
}

export async function changeTeacherPassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ ok: boolean; message?: string; error?: string }> {
  const token = getSavedTeacherToken();
  if (!token) return { ok: false, error: 'Silakan masuk sebagai guru terlebih dahulu.' };
  try {
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      return { ok: true, message: data.message };
    }
    return { ok: false, error: data.error || 'Gagal mengganti sandi.' };
  } catch {
    return { ok: false, error: 'Gagal terhubung ke server.' };
  }
}
