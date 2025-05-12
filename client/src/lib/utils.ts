import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Checks if the user is authenticated by calling the auth API endpoint
 * @returns Promise that resolves to a boolean indicating if user is authenticated
 */
export async function checkAuthentication(): Promise<boolean> {
  try {
    const response = await fetch('/api/auth/user', {
      method: 'GET',
      credentials: 'include', // Important: include cookies in the request
      headers: {
        'Accept': 'application/json',
      },
    });
    
    return response.ok;
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
}

/**
 * Redirects the user to the login page with the current path as returnTo
 */
export function redirectToLogin() {
  const currentPath = encodeURIComponent(window.location.pathname);
  window.location.href = `/api/login?returnTo=${currentPath}`;
}
