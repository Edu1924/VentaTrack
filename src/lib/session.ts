

const ACTIVE_USER_ID_KEY = 'activeUserId';

export function setActiveUserId(userId: string) {
    if (typeof window !== 'undefined') {
        localStorage.setItem(ACTIVE_USER_ID_KEY, userId);
    }
}

export function getActiveUserId(): string | null {
    if (typeof window !== 'undefined') {
        return localStorage.getItem(ACTIVE_USER_ID_KEY);
    }
    return null;
}

export function clearActiveUser() {
    if (typeof window !== 'undefined') {
        localStorage.removeItem(ACTIVE_USER_ID_KEY);
    }
}
