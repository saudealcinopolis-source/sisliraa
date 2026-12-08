import { User, Municipio, LiraFile, Notification, PeriodoLira } from './types';

const STORAGE_KEYS = {
  users: 'lira_users',
  municipios: 'lira_municipios',
  files: 'lira_files',
  notifications: 'lira_notifications',
  periodos: 'lira_periodos',
  currentUser: 'lira_current_user',
};

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getItem<T>(key: string, defaultValue: T): T {
  const data = localStorage.getItem(key);
  if (data) {
    try {
      return JSON.parse(data) as T;
    } catch {
      return defaultValue;
    }
  }
  return defaultValue;
}

function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// Initialize default admin
export function initializeStore(): void {
  const users = getItem<User[]>(STORAGE_KEYS.users, []);
  if (users.length === 0) {
    const defaultAdmin: User = {
      id: generateId(),
      name: 'Administrador',
      email: 'admin@lira.gov.br',
      password: 'admin123',
      role: 'admin',
      createdAt: new Date().toISOString(),
    };
    setItem(STORAGE_KEYS.users, [defaultAdmin]);
  }

  // Initialize default periodos
  const periodos = getItem<PeriodoLira[]>(STORAGE_KEYS.periodos, []);
  if (periodos.length === 0) {
    const now = new Date();
    const defaultPeriodos: PeriodoLira[] = [
      {
        id: generateId(),
        nome: '1º LIRAa - ' + now.getFullYear(),
        dataInicio: new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0],
        dataLimite: new Date(now.getFullYear(), 3, 30).toISOString().split('T')[0],
        ativo: true,
      },
      {
        id: generateId(),
        nome: '2º LIRAa - ' + now.getFullYear(),
        dataInicio: new Date(now.getFullYear(), 4, 1).toISOString().split('T')[0],
        dataLimite: new Date(now.getFullYear(), 7, 30).toISOString().split('T')[0],
        ativo: true,
      },
      {
        id: generateId(),
        nome: '3º LIRAa - ' + now.getFullYear(),
        dataInicio: new Date(now.getFullYear(), 8, 1).toISOString().split('T')[0],
        dataLimite: new Date(now.getFullYear(), 11, 31).toISOString().split('T')[0],
        ativo: true,
      },
    ];
    setItem(STORAGE_KEYS.periodos, defaultPeriodos);
  }
}

// Users
export function getUsers(): User[] {
  return getItem<User[]>(STORAGE_KEYS.users, []);
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find(u => u.email === email);
}

export function getUserById(id: string): User | undefined {
  return getUsers().find(u => u.id === id);
}

export function createUser(user: Omit<User, 'id' | 'createdAt'>): User {
  const users = getUsers();
  const newUser: User = {
    ...user,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  setItem(STORAGE_KEYS.users, users);
  return newUser;
}

export function deleteUser(id: string): void {
  const users = getUsers().filter(u => u.id !== id);
  setItem(STORAGE_KEYS.users, users);
}

export function updateUser(id: string, updates: Partial<User>): void {
  const users = getUsers();
  const index = users.findIndex(u => u.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    setItem(STORAGE_KEYS.users, users);
  }
}

// Municipios
export function getMunicipios(): Municipio[] {
  return getItem<Municipio[]>(STORAGE_KEYS.municipios, []);
}

export function getMunicipioById(id: string): Municipio | undefined {
  return getMunicipios().find(m => m.id === id);
}

export function createMunicipio(municipio: Omit<Municipio, 'id' | 'createdAt'>): Municipio {
  const municipios = getMunicipios();
  const newMunicipio: Municipio = {
    ...municipio,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  municipios.push(newMunicipio);
  setItem(STORAGE_KEYS.municipios, municipios);
  return newMunicipio;
}

export function deleteMunicipio(id: string): void {
  const municipios = getMunicipios().filter(m => m.id !== id);
  setItem(STORAGE_KEYS.municipios, municipios);
}

// Files
export function getFiles(): LiraFile[] {
  return getItem<LiraFile[]>(STORAGE_KEYS.files, []);
}

export function getFilesByMunicipio(municipioId: string): LiraFile[] {
  return getFiles().filter(f => f.municipioId === municipioId);
}

export function addFile(file: Omit<LiraFile, 'id' | 'uploadedAt'>): LiraFile {
  const files = getFiles();
  const newFile: LiraFile = {
    ...file,
    id: generateId(),
    uploadedAt: new Date().toISOString(),
  };
  files.push(newFile);
  setItem(STORAGE_KEYS.files, files);
  return newFile;
}

export function updateFileStatus(fileId: string, status: LiraFile['status']): void {
  const files = getFiles();
  const index = files.findIndex(f => f.id === fileId);
  if (index !== -1) {
    files[index].status = status;
    setItem(STORAGE_KEYS.files, files);
  }
}

export function deleteFile(id: string): void {
  const files = getFiles().filter(f => f.id !== id);
  setItem(STORAGE_KEYS.files, files);
}

// Notifications
export function getNotifications(): Notification[] {
  return getItem<Notification[]>(STORAGE_KEYS.notifications, []);
}

export function getNotificationsByUser(userId: string): Notification[] {
  return getNotifications().filter(n => n.userId === userId);
}

export function getUnreadNotifications(userId: string): Notification[] {
  return getNotifications().filter(n => n.userId === userId && !n.read);
}

export function addNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'read'>): Notification {
  const notifications = getNotifications();
  const newNotification: Notification = {
    ...notification,
    id: generateId(),
    createdAt: new Date().toISOString(),
    read: false,
  };
  notifications.push(newNotification);
  setItem(STORAGE_KEYS.notifications, notifications);
  return newNotification;
}

export function markNotificationRead(id: string): void {
  const notifications = getNotifications();
  const index = notifications.findIndex(n => n.id === id);
  if (index !== -1) {
    notifications[index].read = true;
    setItem(STORAGE_KEYS.notifications, notifications);
  }
}

export function markAllNotificationsRead(userId: string): void {
  const notifications = getNotifications();
  notifications.forEach(n => {
    if (n.userId === userId) n.read = true;
  });
  setItem(STORAGE_KEYS.notifications, notifications);
}

// Periodos
export function getPeriodos(): PeriodoLira[] {
  return getItem<PeriodoLira[]>(STORAGE_KEYS.periodos, []);
}

export function getCurrentPeriodo(): PeriodoLira | undefined {
  const now = new Date();
  const periodos = getPeriodos();
  return periodos.find(p => {
    const inicio = new Date(p.dataInicio);
    const limite = new Date(p.dataLimite);
    return now >= inicio && now <= limite;
  });
}

export function getDaysUntilDeadline(periodo: PeriodoLira): number {
  const now = new Date();
  const limite = new Date(periodo.dataLimite);
  const diff = limite.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

// Current User
export function getCurrentUser(): User | null {
  return getItem<User | null>(STORAGE_KEYS.currentUser, null);
}

export function setCurrentUser(user: User | null): void {
  setItem(STORAGE_KEYS.currentUser, user);
}

export function login(email: string, password: string): User | null {
  const user = getUserByEmail(email);
  if (user && user.password === password) {
    setCurrentUser(user);
    return user;
  }
  return null;
}

export function logout(): void {
  setCurrentUser(null);
}

// Check deadline and send notifications
export function checkDeadlines(): void {
  const periodos = getPeriodos();
  const now = new Date();

  periodos.forEach(periodo => {
    const limite = new Date(periodo.dataLimite);
    const diff = limite.getTime() - now.getTime();
    const daysLeft = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (daysLeft <= 7 && daysLeft > 0) {
      // Find all users of municipalities
      const users = getUsers().filter(u => u.role === 'usuario' && u.municipioId);
      users.forEach(user => {
        const existingFiles = getFilesByMunicipio(user.municipioId!);
        const hasCurrentPeriodo = existingFiles.some(f => f.periodo === periodo.nome);
        
        if (!hasCurrentPeriodo) {
          // Check if notification already sent today
          const notifications = getNotifications();
          const alreadySent = notifications.some(n => 
            n.userId === user.id && 
            n.message.includes(periodo.nome) &&
            new Date(n.createdAt).toDateString() === now.toDateString()
          );

          if (!alreadySent) {
            const municipio = getMunicipioById(user.municipioId!);
            addNotification({
              userId: user.id,
              municipioId: user.municipioId,
              message: `⚠️ Atenção! O prazo para envio do ${periodo.nome} vence em ${daysLeft} dia(s) (${new Date(periodo.dataLimite).toLocaleDateString('pt-BR')}). Envie o LIRAa o quanto antes!`,
              type: 'alerta',
            });
          }
        }
      });
    }
  });
}
