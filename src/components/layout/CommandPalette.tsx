import { useEffect, useMemo, useRef, useState, useId } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@/app/auth/AuthProvider';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { translate, useLocale } from '@/app/i18n/locale';

interface Command {
  label: string;
  path: string;
  hint: string;
}

const PUBLIC_COMMANDS: Command[] = [
  { label: 'Home', path: '/', hint: 'Overview' },
  { label: 'Solution', path: '/#solution', hint: 'What Helicyn does' },
  { label: 'Pilot program', path: '/partners', hint: 'Partner with us' },
  { label: 'Investors', path: '/#investors', hint: 'Talk to the founders' },
  { label: 'Model validation', path: '/model-validation', hint: 'Axiom 1.5 capabilities and public validation charts' },
  { label: 'Careers', path: '/careers', hint: 'Join the team' },
  { label: 'Product access', path: '/login?next=%2Fplatform', hint: 'Sign in or create an account' },
  { label: 'Terms and Conditions', path: '/terms', hint: 'Legal' },
];
const WORKSPACE_COMMANDS: Command[] = [
  { label: 'Workspace', path: '/platform', hint: 'Product and research' },
  { label: 'Research & technical report', path: '/research', hint: 'Coordination framework, findings and full paper' },
  { label: 'Technical report', path: '/report', hint: 'Full thesis' },
  { label: 'Release notes', path: '/patch-notes', hint: 'Changelog' },
  { label: 'Control plane', path: '/control-plane', hint: 'Axiom 1.5 PRO' },
  { label: 'Partner portal', path: '/partner-portal', hint: 'Application' },
  { label: 'Profile', path: '/profile', hint: 'Account' },
];

/**
 * Command palette (Ctrl/Cmd-K) for keyboard navigation. Fully functional: it
 * filters routes and navigates on selection, preserving the legacy search
 * affordance rather than leaving a dead button.
 */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const language = useLocale();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  useDialogFocus(panelRef, open, onClose);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const commands = user ? [...WORKSPACE_COMMANDS, ...PUBLIC_COMMANDS.filter(c => !c.path.startsWith("/login"))] : PUBLIC_COMMANDS;
    if (!q) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q) || translate(c.label).toLowerCase().includes(q) || translate(c.hint).toLowerCase().includes(q));
  }, [query, user, language]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      // Focus after paint.
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [open]);

  if (!open) return null;

  const go = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <div
      className="cmdk-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cmdk-panel" ref={panelRef}>
        <input
          ref={inputRef}
          className="cmdk-input"
          type="text"
          placeholder="Search pages…"
          value={query}
          aria-label="Search pages"
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.max(0, Math.min(a + 1, results.length - 1)));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              const target = results[active];
              if (target) go(target.path);
            }
          }}
        />
        <ul id={listId} className="cmdk-list" role="listbox" aria-label="Pages">
          {results.map((c, i) => (
            <li key={c.path}>
              <button
                type="button"
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={'cmdk-item' + (i === active ? ' is-active' : '')}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(c.path)}
              >
                <span className="cmdk-item__label">{c.label}</span>
                <span className="cmdk-item__hint mono">{c.hint}</span>
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="cmdk-empty mono">No matches</li>}
        </ul>
      </div>
    </div>
  );
}
