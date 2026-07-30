import { pushLocalMutation, pushLocalDelete } from './sync';

export interface BasketballUser {
  id: string;
  username: string;
  fullName: string;
  role: 'admin' | 'scorekeeper';
  isActive: boolean;
  password?: string;
}

export interface BasketballTeam {
  id: string;
  name: string;
  shortCode: string;
  logo?: string;
  department: string;
  color: string;
  wins: number;
  losses: number;
}

export interface BasketballPlayer {
  id: string;
  teamId: string;
  jerseyNumber: number;
  name: string;
  position: string;
  points: number;
  rebounds: number;
  assists: number;
  photo?: string;
}

export interface BasketballMatch {
  id: string;
  teamAId: string;
  teamBId: string;
  scoreA: number;
  scoreB: number;
  quarter: string; // "Q1", "Q2", "Q3", "Q4", "OT", "FINAL"
  timeRemaining: string;
  status: 'upcoming' | 'live' | 'finished';
  venue: string;
  scheduledAt: string;
}

export interface BasketballEventInfo {
  title: string;
  theme: string;
  branch: string;
  venue: string;
  date: string;
}

const DEFAULT_BASKETBALL_USERS: BasketballUser[] = [
  { id: 'bball_admin1', username: 'hoopadmin', fullName: 'League Director (Basketball)', role: 'admin', isActive: true, password: 'admin' },
  { id: 'bball_keeper1', username: 'scorekeeper', fullName: 'Official Scorekeeper', role: 'scorekeeper', isActive: true, password: '123' }
];

const DEFAULT_TEAMS: BasketballTeam[] = [
  { id: 'team1', name: 'HQ Panthers', shortCode: 'PTH', department: 'Executive & HQ', color: '#6366f1', wins: 2, losses: 0, logo: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=200' },
  { id: 'team2', name: 'Branch Warriors', shortCode: 'WAR', department: 'Retail Banking', color: '#f59e0b', wins: 1, losses: 1, logo: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=200' },
  { id: 'team3', name: 'IT Cyberhawks', shortCode: 'HAW', department: 'IT & Digital Tech', color: '#10b981', wins: 0, losses: 2, logo: 'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&q=80&w=200' }
];

const DEFAULT_BASKETBALL_EVENT: BasketballEventInfo = {
  title: 'Bank Cup Basketball Tournament 2026',
  theme: 'Unity, Fitness & Inter-Department Excellence',
  branch: 'Inter-Branch Corporate League',
  venue: 'Bank Sports Complex Gymnasium',
  date: 'December 20, 2026'
};

const STORAGE_KEYS = {
  USERS: 'basketball_users',
  TEAMS: 'basketball_teams',
  PLAYERS: 'basketball_players',
  MATCHES: 'basketball_matches',
  EVENT_INFO: 'basketball_event_info',
  SESSION: 'basketball_session',
};

export const initializeBasketballDB = (force = false) => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS) || force) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_BASKETBALL_USERS));
    localStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(DEFAULT_TEAMS));
    localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.MATCHES, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.EVENT_INFO, JSON.stringify(DEFAULT_BASKETBALL_EVENT));

    pushLocalMutation('basketball_users', DEFAULT_BASKETBALL_USERS);
    pushLocalMutation('basketball_teams', DEFAULT_TEAMS);
    pushLocalMutation('basketball_event_info', DEFAULT_BASKETBALL_EVENT);
  }
};

export const getBasketballDBData = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

export const saveBasketballDBData = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
  pushLocalMutation(key, data);
};

export const getBasketballEventInfo = (): BasketballEventInfo => {
  const data = localStorage.getItem(STORAGE_KEYS.EVENT_INFO);
  return data ? JSON.parse(data) : DEFAULT_BASKETBALL_EVENT;
};

export const getActiveBasketballSession = (): BasketballUser | null => {
  const session = localStorage.getItem(STORAGE_KEYS.SESSION);
  return session ? JSON.parse(session) : null;
};

export const setActiveBasketballSession = (user: BasketballUser | null) => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }
};