import test from 'node:test';
import assert from 'node:assert/strict';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  MatrixLogoMark,
  PermissionDeniedState,
} from '@matrix-crm/ui';
import { mapAuthErrorMessage } from './auth-errors';
import { LoginView } from './login-view';

test('LoginView matches Emerald Teal enterprise layout without old blue branding or health links', () => {
  const html = renderToStaticMarkup(<LoginView googleAuthEnabled registrationEnabled />);

  assert.ok(html.includes('Sign in to MATRIX CRM'));
  assert.ok(html.includes('Access your enterprise customer intelligence workspace.'));
  assert.ok(html.includes('Continue with Google'));
  assert.ok(html.includes('OR CONTINUE WITH EMAIL'));
  assert.ok(html.includes('Work email'));
  assert.ok(html.includes('Password'));
  assert.ok(html.includes('href="/forgot-password"'));
  assert.ok(html.includes('Remember me on this device'));
  assert.ok(html.includes('Sign in'));
  assert.ok(html.includes('href="/register"'));
  assert.ok(html.includes('Create an account'));
  assert.ok(html.includes('Secure multi-tenant workspace'));
  assert.ok(html.includes('Switch to dark theme'));
  assert.ok(html.includes('matrix-card-enter'));
  assert.ok(html.includes('matrix-dot-grid'));

  // Zero old blue/purple branding, zero /health links, zero fake auth controls
  assert.equal(html.includes('/health'), false);
  assert.equal(html.includes('#2563EB'), false);
  assert.equal(html.includes('#14243A'), false);
  assert.equal(html.includes('SAML SSO'), false);
  assert.equal(html.includes('Passkey'), false);
  assert.equal(html.includes('SOC 2 Type II'), false);
});

test('LoginView hides Google/Register when disabled and renders auth error cleanly', () => {
  const html = renderToStaticMarkup(
    <LoginView
      googleAuthEnabled={false}
      registrationEnabled={false}
      initialError={mapAuthErrorMessage('CredentialsSignin')}
    />,
  );

  assert.equal(html.includes('Continue with Google'), false);
  assert.equal(html.includes('Create an account'), false);
  assert.ok(html.includes('Invalid work email or password.'));
  assert.ok(html.includes('role="alert"'));
});

test('MatrixLogoMark renders distinct Emerald Teal palettes for teal, light, and transparent surfaces', () => {
  const tealSvg = renderToStaticMarkup(<MatrixLogoMark tone="teal" />);
  const lightSvg = renderToStaticMarkup(<MatrixLogoMark tone="light" />);
  const autoSvg = renderToStaticMarkup(<MatrixLogoMark tone="auto" />);

  assert.ok(tealSvg.includes('stroke="#F0FDFA"') && tealSvg.includes('fill="#14B8A6"'));
  assert.ok(lightSvg.includes('stroke="#0F3D3E"') && lightSvg.includes('fill="#0F766E"'));
  assert.ok(autoSvg.includes('stroke="currentColor"') && autoSvg.includes('fill="#14B8A6"'));
});

test('Reusable UI state components render Loading, Empty, Error, and PermissionDenied states', () => {
  const loadingHtml = renderToStaticMarkup(<LoadingState title="Loading..." />);
  const emptyHtml = renderToStaticMarkup(<EmptyState title="Empty" />);
  const errorHtml = renderToStaticMarkup(<ErrorState title="Failed" />);
  const deniedHtml = renderToStaticMarkup(<PermissionDeniedState title="Denied" />);

  assert.ok(loadingHtml.includes('Loading...'));
  assert.ok(emptyHtml.includes('Empty'));
  assert.ok(errorHtml.includes('Failed') && errorHtml.includes('role="alert"'));
  assert.ok(deniedHtml.includes('Denied'));
});
