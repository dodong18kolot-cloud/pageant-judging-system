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

export interface BasketballGame {
  id: string;
  roundNumber: number;
  matchNumber: number;
  teamAId: string | null;
  teamBId: string | null;
  scoreA: number;
  scoreB: number;
  winnerTeamId: string | null;
  status: 'upcoming' | 'live' | 'finished';
  quarter: string; // "Q1", "Q2", "Q3", "Q4", "OT", "FINAL"
  timeRemaining: string;
  venue: string;
  scheduledAt: string;
  nextGameId: string | null;
  nextGameSlot: 'A' | 'B' | null;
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
  { id: 'team1', name: 'HQ Panthers', shortCode: 'PTH', department: 'Executive & HQ', color: '#6366f1', wins: 0, losses: 0, pointsFor: 0, pointsAgainst: 0, logo: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=200' },
  { id: 'team2', name: 'Branch Warriors', shortCode: 'WAR', department: 'Retail Banking', color: '#f59e0b', wins: 0, losses: 0, pointsFor: 0, pointsAgainst: 0, logo: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=200' },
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

    // Auto generate initial tournament bracket
    const games = generateSingleEliminationBracket(DEFAULT_TEAMS);
    localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(games));

    pushLocalMutation('basketball_users', DEFAULT_BASKETBALL_USERS);
    pushLocalMutation('basketball_teams', DEFAULT_TEAMS);
    pushLocalMutation('basketball_players', DEFAULT_PLAYERS);
    pushLocalMutation('basketball_games', games);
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

/**
 * AUTOMATIC BRACKET & SCHEDULE GENERATOR
 * Generates single-elimination tournament tree with BYE handling for non-power-of-2 team counts.
 */
export const generateSingleEliminationBracket = (teams: BasketballTeam[]): BasketballGame[] => {
  if (teams.length < 2) return [];

  const teamCount = teams.length;
  let bracketSize = 1;
  while (bracketSize < teamCount) {
    bracketSize *= 2; // Next power of 2 (2, 4, 8, 16, 32...)
  }

  const numRounds = Math.log2(bracketSize);
  const byes = bracketSize - teamCount; // Number of teams getting a Round 1 BYE
  
  const games: BasketballGame[] = [];
  let gameCounter = 1;

  // Structure round by round from Finals back to Round 1 or vice versa
  // We'll create placeholders from Round 1 up to Finals
  const roundMatchCounts: number[] = [];
  let numMatchesInRound = bracketSize / 2;

  for (let r = 1; r <= numRounds; r++) {
    roundMatchCounts.push(numMatchesInRound);
    numMatchesInRound = Math.floor(numMatchesInRound / 2);
  }

  // Map to store match references for linking nextGameId
  const roundGamesMap: Record<number, BasketballGame[]> = {};

  // Build rounds from Finals (numRounds) down to Round 1
  for (let r = numRounds; r >= 1; r--) {
    const matchesInThisRound = roundMatchCounts[r - 1];
    roundGamesMap[r] = [];

    for (let m = 1; m <= matchesInThisRound; m++) {
      const gameId = `game_r${r}_m${m}`;
      
      let nextGameId: string | null = null;
      let nextGameSlot: 'A' | 'B' | null = null;

      if (r < numRounds) {
        const nextRoundMatchNumber = Math.ceil(m / 2);
        nextGameId = `game_r${r + 1}_m${nextRoundMatchNumber}`;
        nextGameSlot = m % 2 === 1 ? 'A' : 'B';
      }

      const game: BasketballGame = {
        id: gameId,
        roundNumber: r,
        matchNumber: m,
        teamAId: null,
        teamBId: null,
        scoreA: 0,
        scoreB: 0,
        winnerTeamId: null,
        status: 'upcoming',
        quarter: 'Q1',
        timeRemaining: '10:00',
        venue: 'Court 1',
        scheduledAt: `Round ${r} - Game ${m}`,
        nextGameId,
        nextGameSlot
      };

      roundGamesMap[r].push(game);
      games.push(game);
    }
  }

  // Seed Teams into Round 1
  const round1Games = roundGamesMap[1];
  const shuffledTeams = [...teams]; // Order as entered

  let teamIdx = 0;

  for (let m = 0; m < round1Games.length; m++) {
    const game = round1Games[m];

    // Assign Team A
    if (teamIdx < shuffledTeams.length) {
      game.teamAId = shuffledTeams[teamIdx].id;
      teamIdx++;
    }

    // Assign Team B (or BYE)
    if (teamIdx < shuffledTeams.length) {
      game.teamBId = shuffledTeams[teamIdx].id;
      teamIdx++;
    } else {
      // BYE! Team A automatically advances
      if (game.teamAId && game.nextGameId) {
        game.status = 'finished';
        game.winnerTeamId = game.teamAId;
        game.scoreA = 20; // Default forfeit/BYE score
        game.scoreB = 0;

        // Auto advance to next game slot
        const targetNextGame = games.find(g => g.id === game.nextGameId);
        if (targetNextGame) {
          if (game.nextGameSlot === 'A') targetNextGame.teamAId = game.teamAId;
          if (game.nextGameSlot === 'B') targetNextGame.teamBId = game.teamAId;
        }
      }
    }
  }

  return games;
};

/**
 * Update score for a game and automatically progress the winner to the next bracket round
 */
export const updateBasketballGameScore = (
  gameId: string,
  scoreA: number,
  scoreB: number,
  status: 'upcoming' | 'live' | 'finished',
  quarter: string = 'FINAL',
  timeRemaining: string = '00:00'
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

  let winnerId: string | null = null;
  if (status === 'finished') {
    if (scoreA > scoreB && game.teamAId) {
      winnerId = game.teamAId;
    } else if (scoreB > scoreA && game.teamBId) {
      winnerId = game.teamBId;
    }
    game.winnerTeamId = winnerId;

    // Advance winner to next game if exists
    if (winnerId && game.nextGameId) {
      const nextGameIdx = games.findIndex(g => g.id === game.nextGameId);
      if (nextGameIdx >= 0) {
        if (game.nextGameSlot === 'A') games[nextGameIdx].teamAId = winnerId;
        if (game.nextGameSlot === 'B') games[nextGameIdx].teamBId = winnerId;
      }
    }

    // Recalculate team standings (wins/losses/points)
    recalculateTeamStandings(games);
  }

  saveBasketballDBData('basketball_games', games);
};

export const recalculateTeamStandings = (games: BasketballGame[]) => {
  const teams = getBasketballDBData<BasketballTeam>('basketball_teams');

  // Reset stats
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