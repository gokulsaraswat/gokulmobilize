import { useEffect, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AUTH_PROVIDERS, linkProvider, listIdentities, unlinkProvider, type LinkedIdentity } from '@gokulsaraswat/auth';
import { bounded, capText, explainAuthError, redirectTarget } from '../../lib/account';
import { ProviderIcon } from './ProviderIcon';

interface ConnectedAccountsProps {
  client: SupabaseClient;
  onBack: () => void;
  onNotice: (message: string) => void;
}

const providerLabel = (provider: string): string =>
  AUTH_PROVIDERS.find((p) => p.id === provider)?.label ??
  (provider === 'email' ? 'Email' : capText(String(provider || 'Account'), 40));

export function ConnectedAccounts({ client, onBack, onNotice }: ConnectedAccountsProps) {
  const [identities, setIdentities] = useState<LinkedIdentity[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const loadSeq = useRef(0);

  const load = (): Promise<void> => {
    // Retry/unlink reloads can overlap: a slow older response must not
    // overwrite the newer list (or resurrect an unlinked row).
    const seq = ++loadSeq.current;
    // Bounded: a hung request showed "Loading…" forever with no retry.
    // Returned so unlink can await the reload before restoring focus
    // (it used to check focus while the old row was still mounted).
    return Promise.race([
      listIdentities(client),
      new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error('Timed out loading connected accounts.')), 8000)),
    ])
      .then((list) => {
        if (seq !== loadSeq.current) return;
        const clean = (v: unknown) => (typeof v === 'string' ? capText(v.replace(/[\u0000-\u001f\u007f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim(), 254) : '');
        const seen = new Set<string>();
        setIdentities((Array.isArray(list) ? list : []).flatMap((i) => { // cap after filtering: junk rows must not push valid ones out
          if (!i || typeof i.identityId !== 'string' || !i.identityId || i.identityId.length > 200 || seen.has(i.identityId)) return [];
          seen.add(i.identityId);
          return [{ ...i, provider: clean(i.provider) || 'account', email: clean(i.email) }];
        }).slice(0, 50)); // a corrupt/huge identity list must not build an unbounded panel
        setError('');
      })
      .catch((err: unknown) => { if (seq === loadSeq.current) setError(explainAuthError(err)); });
  };

  useEffect(() => {
    void load(); // sets state itself; React ignores updates after unmount
  }, []);

  const link = async (provider: (typeof AUTH_PROVIDERS)[number]['id']) => {
    setBusy(provider);
    try {
      await bounded(linkProvider(client, provider, { redirectTo: redirectTarget(window.location) }), 15000, 'Linking timed out. Try again.');
    } catch (err) {
      onNotice(`Could not link: ${explainAuthError(err)}`);
      setBusy('');
    }
  };

  const unlink = async (identity: LinkedIdentity) => {
    if (!window.confirm(`Unlink ${providerLabel(identity.provider)}? You can still sign in with your other account.`)) return;
    setBusy(identity.identityId);
    try {
      await bounded(unlinkProvider(client, identity), 15000, 'Unlinking timed out. Try again.');
      onNotice('Account unlinked');
      await load();
      // The unlinked row (and its focused button) is gone: keep focus in the panel.
      if (document.activeElement === document.body) {
        document.querySelector<HTMLElement>('.account-panel button')?.focus();
      }
    } catch (err) {
      onNotice(`Could not unlink: ${explainAuthError(err)}`);
    } finally {
      setBusy('');
    }
  };

  const back = (
    <button type="button" className="account-btn account-back" disabled={busy !== ''} onClick={onBack}>← Back</button>
  );
  if (error) {
    return (
      <div>
        {back}
        <p className="account-error" role="alert">{error}</p>
        <button type="button" className="account-btn" onClick={() => { setError(''); setIdentities(null); load(); }}>Try again</button>
      </div>
    );
  }
  if (!identities) {
    return (
      <div>
        {back}
        <p className="account-muted" aria-busy="true">Loading…</p>
      </div>
    );
  }

  // Every identity gets a row (two Google accounts, an email identity):
  // showing only the first per provider hid sign-in methods that exist.
  const linkedProviders = new Set(identities.map((item) => item.provider));
  return (
    <>
      {back}
      <ul className="account-identities">
        {identities.map((identity) => (
          <li key={identity.identityId}>
            <span className="account-identity-icon"><ProviderIcon provider={identity.provider} /></span>
            <span className="account-identity-text">
              <strong>{providerLabel(identity.provider)}</strong>
              <small title={identity.email || undefined}>{identity.email || 'Connected'}</small>
            </span>
            {identities.length < 2 ? (
              <span className="account-chip" title="Link another account before you can remove this one">Only way in</span>
            ) : (
              <button type="button" className="account-btn" disabled={busy !== ''} onClick={() => unlink(identity)}>Unlink</button>
            )}
          </li>
        ))}
        {AUTH_PROVIDERS.filter((provider) => !linkedProviders.has(provider.id)).map((provider) => (
          <li key={provider.id}>
            <span className="account-identity-icon"><ProviderIcon provider={provider.id} /></span>
            <span className="account-identity-text">
              <strong>{provider.label}</strong>
              <small>Not connected</small>
            </span>
            <button type="button" className="account-btn is-primary" disabled={busy !== ''} onClick={() => link(provider.id)}>Link</button>
          </li>
        ))}
      </ul>
    </>
  );
}
