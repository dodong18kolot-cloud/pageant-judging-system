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
  { id: 'cr1', name: 'Beauty & Grace', percentage: 40, isActive: true, isPrimary: true },
  { id: 'cr2', name: 'Talent & Creativity', percentage: 30, isActive: true, isPrimary: false },
  { id: 'cr3', name: 'Poise & Personality', percentage: 20, isActive: true, isPrimary: false },
  { id: 'cr4', name: 'Audience Impact', percentage: 10, isActive: true, isPrimary: false },
];

const STORAGE_KEYS = {
  USERS: 'pageant_users',
  CONTESTANTS: 'pageant_contestants',
  CRITERIA: 'pageant_criteria',
  SCORES: 'pageant_scores',
  COMMENTS: 'pageant_comments',
  SUBMISSIONS: 'pageant_submissions',
  LOGS: 'pageant_logs',
  SESSION: 'pageant_session',
};

export const initializeDB = (force = false) => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS) || force) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    localStorage.setItem(STORAGE_KEYS.CONTESTANTS, JSON.stringify(DEFAULT_CONTESTANTS));
    localStorage.setItem(STORAGE_KEYS.CRITERIA, JSON.stringify(DEFAULT_CRITERIA));
    localStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify([]));
    
    const initialLogs: AuditLog[] = [
      {
        id: 'log1',
        userId: 'admin1',
        userFullName: 'System Initializer',
        action: 'DATABASE_SEED',
        timestamp: new Date().toISOString(),
        details: 'Pre-populated database with 1 admin user, 10 contestants, and standard criteria. No default judges created.'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(initialLogs));
  } else {
    // If database already exists, make sure 'admin' user with password 'admin' is explicitly present and active
    const usersStr = localStorage.getItem(STORAGE_KEYS.USERS);
    if (usersStr) {
      try {
        const users: User[] = JSON.parse(usersStr);
        const adminIndex = users.findIndex(u => u.username === 'admin');
        if (adminIndex >= 0) {
          // Update password and roles/active status to ensure validity
          users[adminIndex].password = 'admin';
          users[adminIndex].role = 'admin';
          users[adminIndex].isActive = true;
        } else {
          // Inject default admin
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
        // If storage is corrupted, factory reset
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
      }
    }
  }
};

export const getDBData = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

export const saveDBData = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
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