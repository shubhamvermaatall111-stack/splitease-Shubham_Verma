import { useCallback, useEffect, useState } from 'react';
import { api, unwrap } from '../lib/api.js';

const EMPTY = {
  party: null,
  participants: [],
  expenses: [],
  settlements: [],
  balances: [],
  transfers: [],
  totalSpentMinor: 0,
};

/**
 * Load a party and its full snapshot (participants, expenses, settlements,
 * balances and suggested transfers). Shared by every party sub-page so they
 * stay in sync with a single source of truth.
 */
export function useParty(partyId) {
  const [state, setState] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!partyId) return;
    setLoading(true);
    setError(null);
    try {
      const data = unwrap(await api.get(`/parties/${partyId}`));
      setState({
        party: data.party,
        participants: data.participants || [],
        expenses: data.expenses || [],
        settlements: data.settlements || [],
        balances: data.balances || [],
        transfers: data.transfers || [],
        totalSpentMinor: data.totalSpentMinor || 0,
      });
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [partyId]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, loading, error, reload: load };
}
