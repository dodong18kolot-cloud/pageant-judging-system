"use client";

import { createClient } from '@supabase/supabase-js';
import { VoteRecord, getVotingStatus, saveVotingStatus, getVotes, saveVotes } from './db';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = !!supabaseUrl && !!supabaseAnonKey;

// Mock safety proxy to completely prevent initialization/runtime crashes if credentials are not provided yet.
const mockSupabase = {
  channel: () => ({
    on: () => mockSupabase.channel(),
    subscribe: () => ({})
  }),
  removeChannel: () => {},
  from: () => ({
    select: () => ({
      eq: () => ({
        maybeSingle: async () => ({ data: null, error: null })
      })
    }),
    upsert: async () => ({ error: null }),
    insert: async () => ({ error: null }),
    delete: () => ({
      neq: async () => ({ error: null })
    })
  })
} as any;

// Only instantiate the real Supabase client if the credentials are present
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : mockSupabase;

/**
 * Gets the global voting status from Supabase with absolute strict check.
 */
export async function getGlobalVotingStatus(): Promise<'open' | 'closed'> {
  if (!isSupabaseConfigured) {
    return 'closed';
  }
  try {
    const { data, error } = await supabase
      .from('pageant_settings')
      .select('value')
      .eq('key', 'voting_status')
      .maybeSingle();

    if (error) throw error;
    if (data && (data.value === 'open' || data.value === 'closed')) {
      saveVotingStatus(data.value);
      return data.value;
    }
  } catch (err) {
    console.error("Supabase settings read failed:", err);
    throw err;
  }
  return 'closed';
}

/**
 * Sets the global voting status centrally in Supabase.
 */
export async function setGlobalVotingStatus(status: 'open' | 'closed'): Promise<void> {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured yet. Please add the database integration first.");
  }
  saveVotingStatus(status);
  try {
    const { error } = await supabase
      .from('pageant_settings')
      .upsert({ key: 'voting_status', value: status }, { onConflict: 'key' });
    if (error) throw error;
  } catch (err) {
    console.error("Failed to write voting status to Supabase:", err);
    throw err;
  }
}

/**
 * Gets aggregated global vote counts strictly from Supabase pageant_votes records.
 */
export async function getGlobalVotes(): Promise<VoteRecord[]> {
  if (!isSupabaseConfigured) {
    return [];
  }
  try {
    const { data, error } = await supabase
      .from('pageant_votes')
      .select('contestant_id');

    if (error) throw error;

    // Group & count votes strictly in memory from shared DB table records
    const counts: Record<string, number> = {};
    data?.forEach((row: any) => {
      counts[row.contestant_id] = (counts[row.contestant_id] || 0) + 1;
    });

    const voteRecords: VoteRecord[] = Object.entries(counts).map(([contestantId, votes]) => ({
      contestantId,
      votes
    }));

    saveVotes(voteRecords);
    return voteRecords;
  } catch (err) {
    console.error("Supabase votes fetch failed:", err);
    throw err;
  }
}

/**
 * Records a single vote centrally in Supabase without LocalStorage fallbacks for storage.
 */
export async function recordGlobalVote(contestantId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    throw new Error("Online voting database is not configured. Please contact the Pageant Administrator to connect the database.");
  }
  try {
    const { error } = await supabase
      .from('pageant_votes')
      .insert({ contestant_id: contestantId });
    if (error) throw error;
  } catch (err) {
    console.error("Failed to insert vote in Supabase:", err);
    throw err;
  }
}

/**
 * Resets all votes in Supabase.
 */
export async function resetGlobalVotes(): Promise<void> {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured.");
  }
  try {
    const { error } = await supabase
      .from('pageant_votes')
      .delete()
      .neq('contestant_id', 'FORCE_DELETE_ALL_RECORDS'); // Deletes all rows safely
    if (error) throw error;
    saveVotes([]);
  } catch (err) {
    console.error("Failed to reset votes in Supabase:", err);
    throw err;
  }
}