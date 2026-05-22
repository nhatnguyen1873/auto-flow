import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { auth } from '@/lib/auth';
import { routes } from '@/lib/routes';

export async function requireAuthWithRedirect(
  searchParams:
    | Promise<{ [key: string]: string | string[] | undefined }>
    | { [key: string]: string | string[] | undefined },
  currentPath: string
) {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session) {
    const resolvedSearchParams = await searchParams;
    const urlParams = new URLSearchParams();
    for (const [key, value] of Object.entries(resolvedSearchParams)) {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          value.forEach((v) => urlParams.append(key, v));
        } else {
          urlParams.append(key, value);
        }
      }
    }
    const searchString = urlParams.toString();
    const currentUrl = searchString
      ? `${currentPath}?${searchString}`
      : currentPath;
    redirect(routes.auth.signIn(currentUrl));
  }

  return session;
}
