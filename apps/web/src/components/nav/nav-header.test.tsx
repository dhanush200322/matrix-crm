import test from 'node:test';
import assert from 'node:assert/strict';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NavHeaderView } from './nav-header-view';

test('NavHeaderView renders Sign In when unauthenticated', () => {
  const html = renderToStaticMarkup(<NavHeaderView user={null} />);
  assert.ok(html.includes('Sign In'));
  assert.ok(html.includes('href="/login"'));
  assert.equal(html.includes('/health'), false);
  assert.equal(html.includes('Sign Out'), false);
});

test('NavHeaderView renders user profile and Sign Out when authenticated without exposing secrets', () => {
  const html = renderToStaticMarkup(
    <NavHeaderView user={{ name: 'Dhanush AV', email: 'ro224313@gmail.com' }} />,
  );
  assert.ok(html.includes('Dhanush AV'));
  assert.ok(html.includes('Sign Out'));
  assert.equal(html.includes('Sign In'), false);
  assert.equal(html.includes('apiAccessToken'), false);
  assert.equal(html.includes('apiRefreshToken'), false);
});
