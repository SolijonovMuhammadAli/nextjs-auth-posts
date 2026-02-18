'use server';

import { redirect } from 'next/navigation';
import { AuthService } from '@/lib/services/auth.service';
import { handleActionError } from '@/lib/errors';
import { rateLimitAuth, getClientIp } from '@/lib/auth/rate-limit';
import type { ActionResult, AuthUser } from '@/lib/types';

// ==========================================
// REGISTER ACTION
// ==========================================

export async function registerAction(
  _prevState: ActionResult<AuthUser> | null,
  formData: FormData
): Promise<ActionResult<AuthUser>> {
  try {
    // Rate limit by IP
    const ip = await getClientIp();
    await rateLimitAuth(ip);

    const rawData = {
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword'),
    };

    const session = await AuthService.register(rawData);

    return {
      success: true,
      data: session.user,
      message: 'Account created successfully!',
    };
  } catch (error) {
    const { error: errorMessage, fieldErrors } = handleActionError(error);
    return { success: false, error: errorMessage, fieldErrors };
  }
}

// ==========================================
// LOGIN ACTION
// ==========================================

export async function loginAction(
  _prevState: ActionResult<AuthUser> | null,
  formData: FormData
): Promise<ActionResult<AuthUser>> {
  try {
    // Rate limit by IP
    const ip = await getClientIp();
    await rateLimitAuth(ip);

    const rawData = {
      email: formData.get('email'),
      password: formData.get('password'),
    };

    const session = await AuthService.login(rawData);

    return {
      success: true,
      data: session.user,
      message: 'Welcome back!',
    };
  } catch (error) {
    const { error: errorMessage, fieldErrors } = handleActionError(error);
    return { success: false, error: errorMessage, fieldErrors };
  }
}

// ==========================================
// LOGOUT ACTION
// ==========================================

export async function logoutAction(): Promise<void> {
  await AuthService.logout();
  redirect('/login');
}
