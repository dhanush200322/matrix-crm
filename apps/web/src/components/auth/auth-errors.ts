export function mapAuthErrorMessage(code?: string | null): string | null {
  if (!code) {
    return null;
  }

  switch (code) {
    case 'CredentialsSignin':
      return 'Invalid work email or password.';
    case 'OAuthAccountNotLinked':
      return 'This email is linked to a different sign-in method. Please sign in with your existing method.';
    case 'AccessDenied':
      return 'Sign-in access was denied or cancelled.';
    case 'Configuration':
      return 'Single sign-on is not configured for this workspace.';
    default:
      return 'Unable to complete sign-in. Please verify your credentials and try again.';
  }
}
