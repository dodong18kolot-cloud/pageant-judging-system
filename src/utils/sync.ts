"use client";

import { VoteRecord, getVotingStatus, saveVotingStatus, getVotes, saveVotes } from './db';

// Using a unique and secure KVDB bucket prefix to prevent namespace collisions
const BUCKET_URL = 'https://kvdb.io/A8f9mG1tPyJ3qK5zX2b4v7/';
const STATUS_KEY = 'voting_status';
const VOTES_KEY = 'votes';

/**
 * Gets the global voting status from the central store.
 * Falls back to localStorage if network is offline or rate-limited.
 */
export async function getGlobalVotingStatus(): Promise<'open' | 'closed'> {
  try {
    const response = await fetch(`${BUCKET_URL}${STATUS_KEY}`, {
      method: 'GET',
      headers: { 'Accept': 'text/plain' },
      cache: 'no-store'
    });
    if (response.ok) {
      const status = (await response.text()).trim() as 'open' | 'closed';
      if (status === 'open' || status === 'closed') {
        saveVotingStatus(status); // update local cache
        return status;
      }
    }
  } catch (error) {
    console.warn("Central database unreachable, falling back to local storage:", error);
  }
  return getVotingStatus();
}

/**
 * Sets the global voting status in the central store.
 */
export async function setGlobalVotingStatus(status: 'open' | 'closed'): Promise<void> {
  saveVotingStatus(status); // local update
  try {
    await fetch(`${BUCKET_URL}${STATUS_KEY}`, {
      method: 'POST',
      body: status,
      headers: { 'Content-Type': 'text/plain' }
    });
  } catch (error) {
    console.error("Failed to write voting status to central database:", error);
  }
}

/**
 * Gets the global vote counts from the central store.
 */
export async function getGlobalVotes(): Promise<VoteRecord[]> {
  try {
    const response = await fetch(`${BUCKET_URL}${VOTES_KEY}`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      cache: 'no-store'
    });
    if (response.ok) {
      const text = await response.text();
      if (text.trim()) {
        const votes = JSON.parse(text) as VoteRecord[];
        saveVotes(votes); // update local cache
        return votes;
      }
    }
  } catch (error) {
    console.warn("Central database unreachable for votes, falling back to local storage:", error);
  }
  return getVotes();
}

/**
 * Saves vote records list centrally.
 */
async function saveGlobalVotes(votes: VoteRecord[]): Promise<void> {
  saveVotes(votes); // local cache
  try {
    await fetch(`${BUCKET_URL}${VOTES_KEY}`, {
      method: 'POST',
      body: JSON.stringify(votes),
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error("Failed to write votes to central database:", error);
  }
}

/**
 * Records a single vote for a contestant in the central store.
 */
export async function recordGlobalVote(contestantId: string): Promise<void> {
  // Fetch current votes first
  const votes = await getGlobalVotes();
  const existing = votes.find(v => v.contestantId === contestantId);
  if (existing) {
    existing.votes += 1;
  } else {
    votes.push({ contestantId, votes: 1 });
  }
  await saveGlobalVotes(votes);
}

/**
 * Resets all votes in the central store.
 */
export async function resetGlobalVotes(): Promise<void> {
  await saveGlobalVotes([]);
}