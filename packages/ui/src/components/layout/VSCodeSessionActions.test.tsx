import { afterAll, afterEach, expect, test } from 'bun:test';
import React, { act } from 'react';
import { Window } from 'happy-dom';
import type { Session } from '@/lib/opencode/model';

const browser = new Window({ url: 'http://localhost' });
const descriptors = new Map<string, PropertyDescriptor | undefined>();
for (const [key, value] of Object.entries({ window: browser, document: browser.document, navigator: browser.navigator, localStorage: browser.localStorage, Element: browser.Element, HTMLElement: browser.HTMLElement, CustomEvent: browser.CustomEvent, IS_REACT_ACT_ENVIRONMENT: true })) {
  descriptors.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
  Object.defineProperty(globalThis, key, { value, configurable: true });
}

const { createRoot } = await import('react-dom/client');
const { I18nProvider } = await import('@/lib/i18n');
const { useGlobalSessionsStore } = await import('@/stores/useGlobalSessionsStore');
const { useSessionUIStore } = await import('@/sync/session-ui-store');
const { VSCodeSessionActions } = await import('./VSCodeSessionActions');
const initialSessions = useGlobalSessionsStore.getState();
const initialUI = useSessionUIStore.getState();
const session: Session = {
  id: 'session', title: 'Chat', directory: '/workspace', projectID: 'project', cost: 0,
  tokens: { input: 0, output: 0, reasoning: 0, cache: { read: 0, write: 0 } },
  time: { created: 1, updated: 1 },
};
const host = document.createElement('div');
document.body.append(host);
const root = createRoot(host);

afterEach(async () => {
  await act(async () => root.render(null));
  useGlobalSessionsStore.setState(initialSessions);
  useSessionUIStore.setState(initialUI);
});

afterAll(async () => {
  await act(async () => root.unmount());
  await browser.happyDOM.close();
  for (const [key, descriptor] of descriptors) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else Reflect.deleteProperty(globalThis, key);
  }
});

test('offers archive and delete for the open chat but no actions for a new draft', async () => {
  useGlobalSessionsStore.getState().upsertSession(session);
  useSessionUIStore.setState({ currentSessionId: session.id });
  await act(async () => root.render(<I18nProvider><VSCodeSessionActions /></I18nProvider>));
  expect(host.querySelector('button[aria-label="Archive"]')).not.toBeNull();
  expect(host.querySelector('button[aria-label="Delete"]')).not.toBeNull();
  await act(async () => useSessionUIStore.setState({ currentSessionId: null }));
  expect(host.querySelectorAll('button')).toHaveLength(0);
});

test('an archived chat can be deleted but cannot be archived again', async () => {
  useGlobalSessionsStore.getState().upsertSession({ ...session, time: { ...session.time, archived: 10 } });
  useSessionUIStore.setState({ currentSessionId: session.id });
  await act(async () => root.render(<I18nProvider><VSCodeSessionActions /></I18nProvider>));
  expect(host.querySelector('button[aria-label="Archive"]')).toBeNull();
  expect(host.querySelector('button[aria-label="Delete"]')).not.toBeNull();
});
