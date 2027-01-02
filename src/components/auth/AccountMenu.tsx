import { useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AUTH_PROVIDERS, ensureAppAccess, signInWithProvider, type AppAccessStatus, type AuthProviderId } from '@gokulsaraswat/auth';
import { accessLabel, bounded, capText, explainAuthError, redirectTarget, safeAvatarUrl, stripAuthParams, type AuthConfig } from '../../lib/account';
import { getAuthClient } from '../../lib/auth-client';
import { ConnectedAccounts } from './ConnectedAccounts';
import { firstGrapheme } from '../../lib/grapheme';
import { ProviderIcon } from './ProviderIcon';
import './account.css';

interface AccountMenuProps {
  config: AuthConfig;
}

type View = 'closed' | 'chooser' | 'menu' | 'accounts';

/** Optional sign-in for the hub (app `hub`): guests see "Sign in"; signed-in users get status, Connected accounts and sign out. */
export default function AccountMenu({ config }: AccountMenuProps) {
  const client = getAuthClient(config);
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [access, setAccess] = useState<AppAccessStatus | 'unknown'>('unknown');
  const [view, setView] = useState<View>('closed');
  const [notice, setNotice] = useState<{ text: string; error: boolean }>({ text: '', error: false });
  const showNotice = (text: string, error = false) => setNotice({ text, error });
  const [opening, setOpening] = useState<AuthProviderId | ''>('');
  const [signingOut, setSigningOut] = useState(false);
  const [failedAvatar, setFailedAvatar] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const prevUserId = useRef<string | null | undefined>(undefined);
  const user = session?.user;

  useEffect(() => {
    // A hung session read must not hide Sign in forever (guest state after 6s;
    // onAuthStateChange still delivers a late session).
    let eventSeen = false;
    Promise.race([
      client.auth.getSession().then((result) => ({ ...result, timedOut: false })).catch(() => ({ data: { session: null }, timedOut: false })),
      new Promise<{ data: { session: null }; timedOut: boolean }>((resolve) =>
        window.setTimeout(() => resolve({ data: { session: null }, timedOut: true }), 6000)),
    ]).then(({ data, timedOut }) => {
      const cleaned = stripAuthParams(window.location.href);
      if (cleaned.changed) window.history.replaceState(window.history.state, document.title, cleaned.href);
      if (cleaned.error) showNotice(cleaned.error, true);
      // A timeout null must not overwrite a session onAuthStateChange
      // already delivered (signed-in user shown as guest until reload).
      if (!timedOut || !eventSeen) setSession(data.session);
      setReady(true);
    });
    const { data } = client.auth.onAuthStateChange((_event, next) => { eventSeen = true; setSession(next); });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) { setAccess('unknown'); return; }
    // Account switch (other tab): the previous user's chip must not
    // label the new user while their own check is in flight.
    setAccess('unknown');
    let cancelled = false;
    // Bounded like the session/accounts reads: a hung access check left
    // the chip on "unavailable" with no resolution either way.
    Promise.race([
      ensureAppAccess(client, user.id, 'hub'),
      new Promise<never>((_resolve, reject) => window.setTimeout(() => reject(new Error('timed out')), 8000)),
    ])
      .then((result) => { if (!cancelled) setAccess(result.status); })
      .catch(() => { if (!cancelled) setAccess('unknown'); });
    return () => { cancelled = true; };
  }, [user?.id]);

  useEffect(() => {
    if (view === 'closed') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setView('closed');
        root.current?.querySelector<HTMLElement>('.account-avatar, .account-btn')?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (root.current?.contains(event.target as Node)) return;
      const focusInside = root.current?.contains(document.activeElement);
      setView('closed');
      if (focusInside) root.current?.querySelector<HTMLElement>('.account-avatar, .account-btn')?.focus();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    root.current?.querySelector<HTMLElement>('.account-panel button, .account-panel a')?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onPointer); };
  }, [view]);

  // Session changed under an open panel (other tab sign-in/out): a menu or
  // accounts view for a signed-out user (or chooser for a signed-in one)
  // would act on the wrong state.
  useEffect(() => {
    if (!user && (view === 'menu' || view === 'accounts')) setView('closed');
    if (user && view === 'chooser') setView('closed');
    // Sign-out/in swaps the avatar for the Sign in button (or back): if the
    // focused control was inside this menu it unmounts, so land on its
    // replacement, not <body>. First load (prev undefined) never steals focus.
    const prev = prevUserId.current;
    prevUserId.current = user?.id ?? null;
    if (ready && prev !== undefined && prev !== (user?.id ?? null) && (prev !== null || view !== 'closed') && document.activeElement === document.body) {
      root.current?.querySelector<HTMLElement>('.account-avatar, .account-btn')?.focus();
    }
  }, [user?.id, view, ready]);

  useEffect(() => {
    // Errors stay until replaced (4.5s is too short to read one); only
    // confirmations auto-dismiss.
    if (!notice.text || notice.error) return;
    const timer = window.setTimeout(() => setNotice({ text: '', error: false }), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const signIn = async (provider: AuthProviderId) => {
    setOpening(provider);
    try {
      await bounded(signInWithProvider(client, provider, { redirectTo: redirectTarget(window.location) }), 15000, 'Sign-in timed out. Try again.');
    } catch (err) {
      showNotice(`Could not start sign-in: ${explainAuthError(err)}`, true);
      setOpening('');
    }
  };

  const signOut = async () => {
    // Panel closes at once and the avatar stays until the session flips:
    // reopening + tapping again raced two sign-outs and their notices.
    if (signingOut) return;
    setSigningOut(true);
    setView('closed');
    try {
      const { error } = await bounded(client.auth.signOut(), 15000, 'Sign-out timed out. Try again.');
      showNotice(error ? `Could not sign out: ${explainAuthError(error)}` : 'Signed out', Boolean(error));
    } catch (err) {
      showNotice(`Could not sign out: ${explainAuthError(err)}`, true);
    } finally {
      setSigningOut(false);
    }
  };

  if (!ready) return <span className="account-btn account-placeholder" aria-hidden="true">Sign in</span>;
  // Provider metadata is untrusted in type too: a non-string name would crash
  // rendering ([...name] / React child), so only bounded strings count.
  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
  const text = (v: unknown) => (typeof v === 'string' ? capText(v.replace(/[\u0000-\u001f\u007f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim(), 200) : '');
  const email = text(user?.email);
  const name = text(meta.full_name) || text(meta.name) || email || 'Account';
  // Provider metadata is not trusted markup/URLs: https avatars only.
  const avatarUrl = safeAvatarUrl(meta.avatar_url);

  return (
    <div className="account" ref={root}>
      {user ? (
        <button type="button" className="account-avatar" aria-haspopup="dialog" aria-expanded={view !== 'closed'} aria-label="Account menu" title={email || 'Account'} onClick={() => setView(view === 'closed' ? 'menu' : 'closed')}>
          {avatarUrl && failedAvatar !== avatarUrl ? <img src={avatarUrl} alt="" width={44} height={44} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailedAvatar(avatarUrl)} /> : <span>{(firstGrapheme(name) || 'A').toUpperCase()}</span>}
        </button>
      ) : (
        <button type="button" className="account-btn" aria-haspopup="dialog" aria-expanded={view !== 'closed'} onClick={() => setView(view === 'closed' ? 'chooser' : 'closed')}>Sign in <span className="account-chevron" aria-hidden="true">▾</span></button>
      )}

      {view !== 'closed' && (
        <div className="account-panel" role="dialog" aria-label={view === 'chooser' ? 'Sign in' : view === 'accounts' ? 'Connected accounts' : 'Account'}>
          {view === 'chooser' && (
            <>
              <p className="account-title">Sign in</p>
              <p className="account-muted">Optional. Everything here works without an account.</p>
              {AUTH_PROVIDERS.map((provider) => (
                <button key={provider.id} type="button" className="account-provider" disabled={opening !== ''} onClick={() => signIn(provider.id)}>
                  <ProviderIcon provider={provider.id} />
                  <span>{opening === provider.id ? 'Opening…' : `Continue with ${provider.label}`}</span>
                </button>
              ))}
              <a className="account-provider account-email" href="https://admin-eta-six-83.vercel.app/login">
                <span>✉ Continue with email</span>
              </a>
              <p className="account-muted">One login for every app — Google, GitHub or email.</p>
            </>
          )}
          {view === 'menu' && user && (
            <>
              <div className="account-who">
                <strong title={name}>{name}</strong>
                <small title={email}>{email}</small>
                <span className={`account-chip is-${access}`}>{accessLabel(access)}</span>
              </div>
              <button type="button" className="account-item" onClick={() => setView('accounts')}>Connected accounts</button>
              <button type="button" className="account-item" disabled={signingOut} onClick={signOut}>{signingOut ? 'Signing out…' : 'Sign out'}</button>
            </>
          )}
          {view === 'accounts' && (
            <>
              <p className="account-title">Connected accounts</p>
              <ConnectedAccounts client={client} onBack={() => setView('menu')} onNotice={(text) => showNotice(text, /could not/i.test(text))} />
            </>
          )}
        </div>
      )}
      <div className="account-notice" data-visible={notice.text ? 'true' : 'false'}>
        <span role={notice.error ? 'alert' : 'status'}>{notice.text}</span>
        {notice.text && (
          <button type="button" className="account-notice-dismiss" aria-label="Dismiss message" onClick={() => { setNotice({ text: '', error: false }); root.current?.querySelector<HTMLElement>('.account-avatar, .account-btn')?.focus(); }}>✕</button>
        )}
      </div>
    </div>
  );
}
