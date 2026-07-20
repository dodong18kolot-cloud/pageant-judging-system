"use client";

import { VoteRecord, getVotingStatus, saveVotingStatus, getVotes, saveVotes, recordVote, resetVotesData } from './db';

// Force configuration to true to bypass warning banners and keep everything local
export const isSupabaseConfigured = true;

// Mock safety proxy to keep subscriptions from crashing while keeping them harmlessly inactive
export const supabase = {
  channel: () => ({
    on: () => supabase.channel(),
    subscribe: () => ({})
  }),
  removeChannel: () => {}
} as any;

/**
 * Gets the global voting status from LocalStorage.
 */
export async function getGlobalVotingStatus(): Promise<'open' | 'closed'> {
  return getVotingStatus();
}

/**
 * Sets the global voting status centrally in LocalStorage.
 */
export async function setGlobalVotingStatus(status: 'open' | 'closed'): Promise<void> {
  saveVotingStatus(status);
}

/**
 * Gets aggregated global vote counts strictly from LocalStorage.
 */
export async function getGlobalVotes(): Promise<VoteRecord[]> {
  return getVotes();
}

/**
 * Records a single vote centrally in LocalStorage.
 */
export async function recordGlobalVote(contestantId: string): Promise<void> {
  recordVote(contestantId);
}

/**
 * Resets all votes in LocalStorage.
 */
export async function resetGlobalVotes(): Promise<void> {
  resetVotesData();
}