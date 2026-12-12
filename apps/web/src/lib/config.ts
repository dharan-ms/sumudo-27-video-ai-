export const config = {
  appName: import.meta.env.VITE_APP_NAME ?? "Sumudo27",
  region: import.meta.env.VITE_AWS_REGION ?? "ap-south-1",
  userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID ?? "",
  clientId: import.meta.env.VITE_COGNITO_CLIENT_ID ?? "",
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8787").replace(
    /\/$/,
    "",
  ),
  authConfigured: Boolean(
    import.meta.env.VITE_COGNITO_USER_POOL_ID &&
      import.meta.env.VITE_COGNITO_CLIENT_ID,
  ),
};
