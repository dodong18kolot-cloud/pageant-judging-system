import { pushLocalMutation, pushLocalDelete, broadcastDataChange } from './sync';

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: 'admin' | 'judge';
  isActive: boolean;
  password?: string;
}

export interface Contestant {
  id: string;
  number: number;
  name: string;
  photo: string;
  age: number;
  municipality: string; // Map to "Department" in UI
  isActive: boolean;
}

export interface Criteria {
  id: string;
  name: string;
  percentage: number;
  isActive: boolean;
  isPrimary: boolean;
  maxScore?: number; // Add maxScore configuration (defaults to 100)
}

export interface Score {
  id: string;
  judgeId: string;
  contestantId: string;
  criteriaId: string;
  score: number;
}

export interface Comment {
  id: string;
  judgeId: string;
  contestantId: string;
  comment: string;
}

export interface Submission {
  id: string;
  judgeId: string;
  contestantId: string;
  isFinal: boolean;
  submittedAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userFullName: string;
  action: string;
  timestamp: string;
  details: string;
}

export interface EventInfo {
  title: string;
  theme: string;
  branch: string;
  venue: string;
  date: string;
}

export interface VoteRecord {
  contestantId: string;
  votes: number;
}

const DEFAULT_USERS: User[] = [
  { id: 'admin1', username: 'admin', fullName: 'Pageant Director (Admin)', role: 'admin', isActive: true, password: 'admin' }
];

const DEFAULT_CONTESTANTS: Contestant[] = [
  { id: 'c1', number: 1, name: 'Cassandra Sterling', age: 22, municipality: 'Human Resources', photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400', isActive: true },
  { id: 'c2', number: 2, name: 'Gabriela Vasquez', age: 24, municipality: 'Marketing & PR', photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400', isActive: true },
  { id: 'c3', number: 3, name: 'Aaliyah Jenkins', age: 21, municipality: 'Engineering', photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=400', isActive: true },
  { id: 'c4', number: 4, name: 'Seraphina Rose', age: 23, municipality: 'Sales & BD', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400', isActive: true },
  { id: 'c5', number: 5, name: 'Isabella Zhang', age: 20, municipality: 'Operations', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400', isActive: true },
  { id: 'c6', number: 6, name: 'Natasha Romanov', age: 25, municipality: 'Finance', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400', isActive: true },
  { id: 'c7', number: 7, name: 'Elena Gilbert', age: 22, municipality: 'Customer Success', photo: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=400', isActive: true },
  { id: 'c8', number: 8, name: 'Chloe Bourgeois', age: 19, municipality: 'R & D', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=400', isActive: true },
  { id: 'c9', number: 9, name: 'Penelope Featherington', age: 21, municipality: 'Legal', photo: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&q=80&w=400', isActive: true },
  { id: 'c10', number: 10, name: 'Diana Prince', age: 24, municipality: 'Product Management', photo: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&q=80&w=400', isActive: true },
];

const DEFAULT_CRITERIA: Criteria[] = [
  { id: 'cr1', name: 'Production Number', percentage: 25, isActive: true, isPrimary: true, maxScore: 100 },
  { id: 'cr2', name: 'Corporate Attire', percentage: 25, isActive: true, isPrimary: false, maxScore: 100 },
  { id: 'cr3', name: 'Talent', percentage: 25, isActive: true, isPrimary: false, maxScore: 100 },
  { id: 'cr4', name: 'Question and Answer', percentage: 25, isActive: true, isPrimary: false, maxScore: 100 },
];

const DEFAULT_EVENT_INFO: EventInfo = {
  title: 'Bank Pageant 2026',
  theme: 'Synergy and Excellence in Financial Service',
  branch: 'Main HQ Branch',
  venue: 'Grand Corporate Ballroom',
  date: 'December 18, 2026'
};

const STORAGE_KEYS = {
  USERS: 'pageant_users',
  CONTESTANTS: 'pageant_contestants',
  CRITERIA: 'pageant_criteria',
  SCORES: 'pageant_scores',
  COMMENTS: 'pageant_comments',
  SUBMISSIONS: 'pageant_submissions',
  LOGS: 'pageant_logs',
  SESSION: 'pageant_session',
  EVENT_INFO: 'pageant_event_info',
  VOTING_STATUS: 'pageant_voting_status',
  VOTES: 'pageant_votes',
};

export const initializeDB = (force = false) => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS) || force) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    localStorage.setItem(STORAGE_KEYS.CONTESTANTS, JSON.stringify(DEFAULT_CONTESTANTS));
    localStorage.setItem(STORAGE_KEYS.CRITERIA, JSON.stringify(DEFAULT_CRITERIA));
    localStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.EVENT_INFO, JSON.stringify(DEFAULT_EVENT_INFO));
    localStorage.setItem(STORAGE_KEYS.VOTING_STATUS, JSON.stringify('closed'));
    localStorage.setItem(STORAGE_KEYS.VOTES, JSON.stringify([]));
    
    const initialLogs: AuditLog[] = [
      {
        id: 'log1',
        userId: 'admin1',
        userFullName: 'System Initializer',
        action: 'DATABASE_SEED',
        timestamp: new Date().toISOString(),
        details: 'Pre-populated database with 1 admin user, 10 contestants, standard criteria, default event info, and voting status.'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(initialLogs));

    // Seed to Supabase if config is ready
    pushLocalMutation('pageant_users', DEFAULT_USERS);
    pushLocalMutation('pageant_contestants', DEFAULT_CONTESTANTS);
    pushLocalMutation('pageant_criteria', DEFAULT_CRITERIA);
    pushLocalMutation('pageant_event_info', DEFAULT_EVENT_INFO);
    pushLocalMutation('pageant_voting_status', 'closed');
    pushLocalMutation('pageant_logs', initialLogs);
  } else {
    // Check and set default event info if not found
    if (!localStorage.getItem(STORAGE_KEYS.EVENT_INFO)) {
      localStorage.setItem(STORAGE_KEYS.EVENT_INFO, JSON.stringify(DEFAULT_EVENT_INFO));
    }
    // Check and set default voting status if not found
    if (!localStorage.getItem(STORAGE_KEYS.VOTING_STATUS)) {
      localStorage.setItem(STORAGE_KEYS.VOTING_STATUS, JSON.stringify('closed'));
    }
    // Check and set default votes if not found
    if (!localStorage.getItem(STORAGE_KEYS.VOTES)) {
      localStorage.setItem(STORAGE_KEYS.VOTES, JSON.stringify([]));
    }
    
    const usersStr = localStorage.getItem(STORAGE_KEYS.USERS);
    if (usersStr) {
      try {
        const users: User[] = JSON.parse(usersStr);
        const adminIndex = users.findIndex(u => u.username === 'admin');
        if (adminIndex >= 0) {
          users[adminIndex].password = 'admin';
          users[adminIndex].role = 'admin';
          users[adminIndex].isActive = true;
        } else {
          users.push({
            id: 'admin1',
            username: 'admin',
            fullName: 'Pageant Director (Admin)',
            role: 'admin',
            isActive: true,
            password: 'admin'
          });
        }
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      } catch (e) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
      }
    }
  }
};

export const getDBData = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

export const getEventInfo = (): EventInfo => {
  const data = localStorage.getItem(STORAGE_KEYS.EVENT_INFO);
  return data ? JSON.parse(data) : DEFAULT_EVENT_INFO;
};

export const saveEventInfo = (info: EventInfo) => {
  localStorage.setItem(STORAGE_KEYS.EVENT_INFO, JSON.stringify(info));
  pushLocalMutation('pageant_event_info', info);
};

export const saveDBData = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
  pushLocalMutation(key, data);
};

export const deleteDBItem = (key: string, idField: string, idValue: string) => {
  const current = getDBData<any>(key);
  const filtered = current.filter(item => item[idField] !== idValue);
  localStorage.setItem(key, JSON.stringify(filtered));
  pushLocalDelete(key, idField, idValue);
};

export const addAuditLog = (userId: string, userFullName: string, action: string, details: string) => {
  const logs = getDBData<AuditLog>(STORAGE_KEYS.LOGS);
  const newLog: AuditLog = {
    id: 'log_' + Date.now(),
    userId,
    userFullName,
    action,
    timestamp: new Date().toISOString(),
    details
  };
  saveDBData(STORAGE_KEYS.LOGS, [newLog, ...logs]);
};

export const getActiveSession = (): User | null => {
  const session = localStorage.getItem(STORAGE_KEYS.SESSION);
  return session ? JSON.parse(session) : null;
};

export const setActiveSession = (user: User | null) => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
    addAuditLog(user.id, user.fullName, 'LOGIN', `User logged in with role: ${user.role}`);
  } else {
    const current = getActiveSession();
    if (current) {
      addAuditLog(current.id, current.fullName, 'LOGOUT', 'User logged out successfully.');
    }
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }
};

// Voting specific helpers
export const getVotingStatus = (): 'open' | 'closed' => {
  const status = localStorage.getItem(STORAGE_KEYS.VOTING_STATUS);
  return status ? JSON.parse(status) : 'closed';
};

export const saveVotingStatus = (status: 'open' | 'closed') => {
  localStorage.setItem(STORAGE_KEYS.VOTING_STATUS, JSON.stringify(status));
};

export const getVotes = (): VoteRecord[] => {
  const votes = localStorage.getItem(STORAGE_KEYS.VOTES);
  return votes ? JSON.parse(votes) : [];
};

export const saveVotes = (votes: VoteRecord[]) => {
  localStorage.setItem(STORAGE_KEYS.VOTES, JSON.stringify(votes));
};

export const recordVote = (contestantId: string) => {
  const votes = getVotes();
  const existing = votes.find(v => v.contestantId === contestantId);
  if (existing) {
    existing.votes += 1;
  } else {
    votes.push({ contestantId, votes: 1 });
  }
  saveVotes(votes);
};

export const resetVotesData = () => {
  saveVotes([]);
};