export const routes = {
  root: () => '/',
  auth: {
    signIn: (redirectUrl?: string) =>
      redirectUrl
        ? `/sign-in?redirectUrl=${encodeURIComponent(redirectUrl)}`
        : '/sign-in',
    signUp: (redirectUrl?: string) =>
      redirectUrl
        ? `/sign-up?redirectUrl=${encodeURIComponent(redirectUrl)}`
        : '/sign-up'
  },
  dashboard: {
    workflows: () => '/workflows',
    credentials: () => '/credentials',
    executions: () => '/executions',
    executionDetails: (id: string) => `/executions/${id}`
  }
} as const;
