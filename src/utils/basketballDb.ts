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
  pointsFor: number;
  pointsAgainst: number;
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

export interface QuarterScores {
  q1A: number; q1B: number;
  q2A: number; q2B: number;
  q3A: number; q3B: number;
  q4A: number; q4B: number;
  otA?: number; otB?: number;
}

export interface BasketballGame {
  id: string;
  roundNumber: number;
  matchNumber: number;
  stageLabel?: string; // Optional custom stage/round label e.g. "Quarterfinal", "Semifinals", "Finals"
  teamAId: string | null;
  teamBId: string | null;
  scoreA: number;
  scoreB: number;
  winnerTeamId: string | null;
  status: 'upcoming' | 'live' | 'finished';
  quarter: string; // "Q1", "Q2", "Q3", "Q4", "OT", "FINAL"
  timeRemaining: string;
  venue: string;
  scheduledAt: string; // Formatting text
  scheduledDate: string; // ISO date format YYYY-MM-DD
  time: string; // e.g. "06:00 PM"
  nextGameId: string | null;
  nextGameSlot: 'A' | 'B' | null;
  quarterScores?: QuarterScores;
}

export interface BasketballEventInfo {
  title: string;
  theme: string;
  branch: string;
  venue: string;
  date: string;
  format: 'single_elimination' | 'round_robin';
}

const DEFAULT_BASKETBALL_USERS: BasketballUser[] = [
  { id: 'bball_admin1', username: 'hoopadmin', fullName: 'League Director (Basketball)', role: 'admin', isActive: true, password: 'admin' },
  { id: 'bball_keeper1', username: 'scorekeeper', fullName: 'Official Scorekeeper', role: 'scorekeeper', isActive: true, password: '123' }
];

const DEFAULT_TEAMS: BasketballTeam[] = [
  { id: 'team1', name: 'HQ Panthers', shortCode: 'PTH', department: 'Executive & HQ', color: '#6366f1', wins: 1, losses: 0, pointsFor: 84, pointsAgainst: 76, logo: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=200' },
  { id: 'team2', name: 'Branch Warriors', shortCode: 'WAR', department: 'Retail Banking', color: '#f59e0b', wins: 0, losses: 1, pointsFor: 76, pointsAgainst: 84, logo: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=200' },
  { id: 'team3', name: 'IT Cyberhawks', shortCode: 'HAW', department: 'IT & Digital Tech', color: '#10b981', wins: 0, losses: 0, pointsFor: 0, pointsAgainst: 0, logo: 'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&q=80&w=200' },
  { id: 'team4', name: 'Finance Eagles', shortCode: 'EGL', department: 'Finance & Audit', color: '#ec4899', wins: 0, losses: 0, pointsFor: 0, pointsAgainst: 0, logo: 'https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=200' }
];

const DEFAULT_PLAYERS: BasketballPlayer[] = [
  { id: 'p1', teamId: 'team1', jerseyNumber: 23, name: 'Michael Jordan', position: 'Shooting Guard', points: 0, rebounds: 0, assists: 0, photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200' },
  { id: 'p2', teamId: 'team1', jerseyNumber: 6, name: 'LeBron James', position: 'Small Forward', points: 0, rebounds: 0, assists: 0, photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200' },
  { id: 'p3', teamId: 'team2', jerseyNumber: 30, name: 'Steph Curry', position: 'Point Guard', points: 0, rebounds: 0, assists: 0, photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200' },
  { id: 'p4', teamId: 'team3', jerseyNumber: 34, name: 'Giannis Antetokounmpo', position: 'Power Forward', points: 0, rebounds: 0, assists: 0, photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200' }
];

const DEFAULT_BASKETBALL_EVENT: BasketballEventInfo = {
  title: 'Bank Cup Basketball Tournament 2026',
  theme: 'Unity, Fitness & Inter-Department Excellence',
  branch: 'Inter-Branch Corporate League',
  venue: 'Bank Sports Complex Gymnasium',
  date: 'December 20, 2026',
  format: 'single_elimination'
};

// Date helper strings relative to local date
const getRelativeISO = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

const DEFAULT_GAMES: BasketballGame[] = [
  {
    id: 'game_sample_1',
    roundNumber: 1,
    matchNumber: 1,
    stageLabel: 'Round 1',
    teamAId: 'team1',
    teamBId: 'team2',
    scoreA: 84,
    scoreB: 76,
    winnerTeamId: 'team1',
    status: 'finished',
    quarter: 'FINAL',
    timeRemaining: '00:00',
    venue: 'Main Gymnasium Court A',
    scheduledAt: 'Round 1 - Game 1',
    scheduledDate: getRelativeISO(-1),
    time: '05:00 PM',
    nextGameId: 'game_sample_3',
    nextGameSlot: 'A',
    quarterScores: { q1A: 20, q1B: 18, q2A: 22, q2B: 19, q3A: 18, q3B: 20, q4A: 24, q4B: 19 }
  },
  {
    id: 'game_sample_2',
    roundNumber: 1,
    matchNumber: 2,
    stageLabel: 'Round 1',
    teamAId: 'team3',
    teamBId: 'team4',
    scoreA: 52,
    scoreB: 48,
    winnerTeamId: null,
    status: 'live',
    quarter: 'Q3',
    timeRemaining: '04:12',
    venue: 'Main Gymnasium Court A',
    scheduledAt: 'Round 1 - Game 2',
    scheduledDate: getRelativeISO(0),
    time: '07:30 PM',
    nextGameId: 'game_sample_3',
    nextGameSlot: 'B',
    quarterScores: { q1A: 18, q1B: 15, q2A: 20, q2B: 22, q3A: 14, q3B: 11, q4A: 0, q4B: 0 }
  },
  {
    id: 'game_sample_3',
    roundNumber: 2,
    matchNumber: 3,
    stageLabel: 'Finals',
    teamAId: 'team1',
    teamBId: null,
    scoreA: 0,
    scoreB: 0,
    winnerTeamId: null,
    status: 'upcoming',
    quarter: 'Q1',
    timeRemaining: '10:00',
    venue: 'Main Gymnasium Court A',
    scheduledAt: 'Finals - Game 3',
    scheduledDate: getRelativeISO(1),
    time: '08:00 PM',
    nextGameId: null,
    nextGameSlot: null
  }
];

const STORAGE_KEYS = {
  USERS: 'basketball_users',
  TEAMS: 'basketball_teams',
  PLAYERS: 'basketball_players',
  GAMES: 'basketball_games',
  EVENT_INFO: 'basketball_event_info',
  SESSION: 'basketball_session',
};

export const initializeBasketballDB = (force = false) => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS) || force) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_BASKETBALL_USERS));
    localStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(DEFAULT_TEAMS));
    localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(DEFAULT_PLAYERS));
    localStorage.setItem(STORAGE_KEYS.EVENT_INFO, JSON.stringify(DEFAULT_BASKETBALL_EVENT));
    localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(DEFAULT_GAMES));

    pushLocalMutation('basketball_users', DEFAULT_BASKETBALL_USERS);
    pushLocalMutation('basketball_teams', DEFAULT_TEAMS);
    pushLocalMutation('basketball_players', DEFAULT_PLAYERS);
    pushLocalMutation('basketball_games', DEFAULT_GAMES);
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

export const deleteBasketballGame = (gameId: string) => {
  const games = getBasketballDBData<BasketballGame>('basketball_games');
  const filtered = games.filter(g => g.id !== gameId);
  localStorage.setItem('basketball_games', JSON.stringify(filtered));
  pushLocalDelete('basketball_games', 'id', gameId);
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

export const updateBasketballGameScore = (
  gameId: string,
  scoreA: number,
  scoreB: number,
  status: 'upcoming' | 'live' | 'finished',
  quarter: string = 'FINAL',
  timeRemaining: string = '00:00',
  scheduledDate?: string,
  time?: string,
  quarterScores?: QuarterScores
) => {
  const games = getBasketballDBData<BasketballGame>('basketball_games');
  const gameIdx = games.findIndex(g => g.id === gameId);
  if (gameIdx === -1) return;

  const game = games[gameIdx];
  game.scoreA = scoreA;
  game.scoreB = scoreB;
  game.status = status;
  game.quarter = quarter;
  game.timeRemaining = timeRemaining;
  if (scheduledDate) game.scheduledDate = scheduledDate;
  if (time) game.time = time;
  if (quarterScores) game.quarterScores = quarterScores;

  let winnerId: string | null = null;
  if (status === 'finished') {
    if (scoreA > scoreB && game.teamAId) {
      winnerId = game.teamAId;
    } else if (scoreB > scoreA && game.teamBId) {
      winnerId = game.teamBId;
    }
    game.winnerTeamId = winnerId;

    if (winnerId && game.nextGameId) {
      const nextGameIdx = games.findIndex(g => g.id === game.nextGameId);
      if (nextGameIdx >= 0) {
        if (game.nextGameSlot === 'A') games[nextGameIdx].teamAId = winnerId;
        if (game.nextGameSlot === 'B') games[nextGameIdx].teamBId = winnerId;
      }
    }

    recalculateTeamStandings(games);
  }

  saveBasketballDBData('basketball_games', games);
};

export const recalculateTeamStandings = (games: BasketballGame[]) => {
  const teams = getBasketballDBData<BasketballTeam>('basketball_teams');

  teams.forEach(t => {
    t.wins = 0;
    t.losses = 0;
    t.pointsFor = 0;
    t.pointsAgainst = 0;
  });

  games.forEach(g => {
    if (g.status === 'finished' && g.teamAId && g.teamBId) {
      const teamA = teams.find(t => t.id === g.teamAId);
      const teamB = teams.find(t => t.id === g.teamBId);

      if (teamA && teamB) {
        teamA.pointsFor += g.scoreA;
        teamA.pointsAgainst += g.scoreB;
        teamB.pointsFor += g.scoreB;
        teamB.pointsAgainst += g.scoreA;

        if (g.scoreA > g.scoreB) {
          teamA.wins += 1;
          teamB.losses += 1;
        } else if (g.scoreB > g.scoreA) {
          teamB.wins += 1;
          teamA.losses += 1;
        }
      }
    }
  });

  saveBasketballDBData('basketball_teams', teams);
};