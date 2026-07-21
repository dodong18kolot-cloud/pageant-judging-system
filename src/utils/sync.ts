"use client";

import { createClient } from '@supabase/supabase-js';
import { VoteRecord, getDBData, saveDBData } from './db';

// Access Supabase credentials directly from Vite environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// If both are present, we consider Supabase fully configured
export const isSupabaseConfigured = !!supabaseUrl && !!supabaseAnonKey;

// Verbose connection diagnostics on client boot
console.log("[CrownCast Sync] Checking environment variables...");
console.log("- VITE_SUPABASE_URL configured:", !!supabaseUrl, "Value start:", supabaseUrl ? supabaseUrl.substring(0, 15) + "..." : "empty");
console.log("- VITE_SUPABASE_ANON_KEY configured:", !!supabaseAnonKey);

// Fallback to placeholder if environment variables are missing
const actualUrl = isSupabaseConfigured ? supabaseUrl : 'https://placeholder-endpoint-for-crowncast.supabase.co';
const actualKey = isSupabaseConfigured ? supabaseAnonKey : 'placeholder-anon-key';

// Create and export the client instance safely
export const supabase = createClient(actualUrl, actualKey);

/**
 * Custom event dispatcher to force React re-renders when data syncs from Supabase
 */
export function broadcastDataChange() {
  window.dispatchEvent(new CustomEvent('crowncast-db-sync'));
}

/**
 * Initialize background listeners that fetch initial database states and bind real-time event subscriptions.
 */
export async function startRealtimeSync() {
  if (!isSupabaseConfigured) {
    console.warn("[CrownCast Sync] startRealtimeSync bypassed: Supabase credentials missing from runtime client environment.");
    return;
  }

  const tablesToSync = [
    { name: 'pageant_voting_status', localKey: 'pageant_voting_status_raw' },
    { name: 'pageant_event_info', localKey: 'pageant_event_info_raw' },
    { name: 'pageant_users', localKey: 'pageant_users' },
    { name: 'pageant_contestants', localKey: 'pageant_contestants' },
    { name: 'pageant_criteria', localKey: 'pageant_criteria' },
    { name: 'pageant_scores', localKey: 'pageant_scores' },
    { name: 'pageant_comments', localKey: 'pageant_comments' },
    { name: 'pageant_submissions', localKey: 'pageant_submissions' },
    { name: 'pageant_logs', localKey: 'pageant_logs' },
    { name: 'pageant_votes', localKey: 'pageant_votes' }
  ];

  // Helper to fetch and cache a table
  const fetchAndCacheTable = async (table: string, localKey: string) => {
    try {
      const { data, error } = await supabase.from(table).select('*');
      if (error) throw error;
      if (data) {
        if (table === 'pageant_voting_status') {
          const globalStatus = data.find(r => r.id === 'global')?.status || 'closed';
          localStorage.setItem('pageant_voting_status', JSON.stringify(globalStatus));
          console.log("[CrownCast Sync] Local cache updated: pageant_voting_status =", globalStatus);
        } else if (table === 'pageant_event_info') {
          const globalEvent = data[0] || null;
          if (globalEvent) {
            localStorage.setItem('pageant_event_info', JSON.stringify(globalEvent));
          }
        } else {
          localStorage.setItem(localKey, JSON.stringify(data));
        }
      }
    } catch (err) {
      console.warn(`[CrownCast Sync] Initial sync table fetch failed for table: ${table}`, err);
    }
  };

  // Perform initial load for all tables concurrently
  await Promise.all(tablesToSync.map(t => fetchAndCacheTable(t.name, t.localKey)));
  broadcastDataChange();

  // Setup generic realtime listener channel for instantaneous cross-device push updates
  const channel = supabase
    .channel('db-all-changes')
    .on('postgres_changes', { event: '*', schema: 'public' }, async (payload) => {
      console.log("[CrownCast Sync] Real-time mutation detected:", payload.table, payload.eventType);
      const { table } = payload;
      const match = tablesToSync.find(t => t.name === table);
      if (match) {
        await fetchAndCacheTable(match.name, match.localKey);
        broadcastDataChange();
      }
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Synchronizes local mutation outputs to Supabase directly.
 */
export async function pushLocalMutation(table: string, data: any) {
  if (!isSupabaseConfigured) return;
  try {
    // Determine mapping formats for structural settings
    if (table === 'pageant_voting_status') {
      const statusValue = typeof data === 'string' ? data : 'closed';
      const { error } = await supabase.from('pageant_voting_status').upsert({ id: 'global', status: statusValue });
      if (error) throw error;
      console.log("[CrownCast Sync] Successfully wrote pageant_voting_status to Supabase:", statusValue);
    } else if (table === 'pageant_event_info') {
      const { error } = await supabase.from('pageant_event_info').upsert({ id: 'global', ...data });
      if (error) throw error;
    } else {
      // Direct array mapping upserts
      const items = Array.isArray(data) ? data : [data];
      if (items.length > 0) {
        const { error } = await supabase.from(table).upsert(items);
        if (error) throw error;
      }
    }
  } catch (err) {
    console.error(`[CrownCast Sync] Mutation write-through failed for table ${table}:`, err);
    throw err; // Bubble the database exception up to the UI toast layers
  }
}

/**
 * Sync helper deletes.
 */
export async function pushLocalDelete(table: string, idField: string, idValue: string) {
  if (!isSupabaseConfigured) return;
  try {
    const { error } = await supabase.from(table).delete().eq(idField, idValue);
    if (error) throw error;
  } catch (err) {
    console.error(`[CrownCast Sync] Deletion write-through failed for table ${table}:`, err);
    throw err; // Propagate delete exceptions
  }
}

/**
 * Gets global voting status.
 */
export async function getGlobalVotingStatus(): Promise<'open' | 'closed'> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('pageant_voting_status').select('*').eq('id', 'global').single();
    if (error) {
      console.error("[CrownCast Sync] getGlobalVotingStatus query failed:", error.message, error.details);
    }
    if (data) {
      console.log("[CrownCast Sync] getGlobalVotingStatus directly returned:", data.status);
      return data.status as 'open' | 'closed';
    }
  }
  const status = localStorage.getItem('pageant_voting_status');
  console.log("[CrownCast Sync] getGlobalVotingStatus fell back to localStorage:", status);
  return status ? JSON.parse(status) : 'closed';
}

/**
 * Sets global voting status.
 */
export async function setGlobalVotingStatus(status: 'open' | 'closed'): Promise<void> {
  localStorage.setItem('pageant_voting_status', JSON.stringify(status));
  await pushLocalMutation('pageant_voting_status', status);
  broadcastDataChange();
}

/**
 * Gets aggregated global vote counts.
 */
export async function getGlobalVotes(): Promise<VoteRecord[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('pageant_votes').select('*');
    if (error) {
      console.error("[CrownCast Sync] getGlobalVotes query failed:", error.message);
    }
    if (data) return data as VoteRecord[];
  }
  const votes = localStorage.getItem('pageant_votes');
  return votes ? JSON.parse(votes) : [];
}

/**
 * Records a vote and updates Supabase.
 */
export async function recordGlobalVote(contestantId: string): Promise<void> {
  const votes = await getGlobalVotes();
  const existing = votes.find(v => v.contestantId === contestantId);
  const newCount = existing ? existing.votes + 1 : 1;

  if (existing) {
    existing.votes = newCount;
  } else {
    votes.push({ contestantId, votes: newCount });
  }

  localStorage.setItem('pageant_votes', JSON.stringify(votes));
  
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('pageant_votes').upsert({ contestantId, votes: newCount });
    if (error) {
      console.error("[CrownCast Sync] recordGlobalVote upsert failed:", error.message);
      throw error;
    }
  }
  broadcastDataChange();
}

/**
 * Resets all votes.
 */
export async function resetGlobalVotes(): Promise<void> {
  localStorage.setItem('pageant_votes', JSON.stringify([]));
  if (isSupabaseConfigured) {
    const votes = await getGlobalVotes();
    for (const v of votes) {
      const { error } = await supabase.from('pageant_votes').upsert({ contestantId: v.contestantId, votes: 0 });
      if (error) {
        console.error("[CrownCast Sync] resetGlobalVotes clear loop failed:", error.message);
        throw error;
      }
    }
  }
  broadcastDataChange();
}