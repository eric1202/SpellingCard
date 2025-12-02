// LocalStorage keys
const KEYS = {
    FAVORITES: 'spelling_favorites',
    HISTORY: 'spelling_history',
    ERRORS: 'spelling_errors',
    STATS: 'spelling_stats'
};

/**
 * Get favorites list
 * @returns {Array} - Array of favorite word objects
 */
export function getFavorites() {
    try {
        const data = localStorage.getItem(KEYS.FAVORITES);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error('Error reading favorites:', e);
        return [];
    }
}

/**
 * Add word to favorites
 * @param {Object} word - Word object to add
 */
export function addFavorite(word) {
    try {
        const favorites = getFavorites();
        // Check if already exists
        if (!favorites.find(f => f.word === word.word)) {
            favorites.push({
                ...word,
                addedAt: new Date().toISOString()
            });
            localStorage.setItem(KEYS.FAVORITES, JSON.stringify(favorites));
        }
    } catch (e) {
        console.error('Error adding favorite:', e);
    }
}

/**
 * Remove word from favorites
 * @param {string} wordText - Word to remove
 */
export function removeFavorite(wordText) {
    try {
        const favorites = getFavorites();
        const filtered = favorites.filter(f => f.word !== wordText);
        localStorage.setItem(KEYS.FAVORITES, JSON.stringify(filtered));
    } catch (e) {
        console.error('Error removing favorite:', e);
    }
}

/**
 * Check if word is favorited
 * @param {string} wordText - Word to check
 * @returns {boolean}
 */
export function isFavorite(wordText) {
    const favorites = getFavorites();
    return favorites.some(f => f.word === wordText);
}

/**
 * Clear all favorites
 */
export function clearFavorites() {
    try {
        localStorage.setItem(KEYS.FAVORITES, JSON.stringify([]));
    } catch (e) {
        console.error('Error clearing favorites:', e);
    }
}

/**
 * Save session history
 * @param {Object} session - Session data
 */
export function saveSession(session) {
    try {
        const history = getHistory();
        history.unshift({
            ...session,
            completedAt: new Date().toISOString()
        });
        // Keep only last 50 sessions
        const trimmed = history.slice(0, 50);
        localStorage.setItem(KEYS.HISTORY, JSON.stringify(trimmed));
    } catch (e) {
        console.error('Error saving session:', e);
    }
}

/**
 * Get session history
 * @returns {Array} - Array of session objects
 */
export function getHistory() {
    try {
        const data = localStorage.getItem(KEYS.HISTORY);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error('Error reading history:', e);
        return [];
    }
}

/**
 * Save error words
 * @param {Array} errors - Array of error word objects
 */
export function saveErrors(errors) {
    try {
        const existing = getErrors();
        // Merge with existing, update counts
        const errorMap = new Map();

        existing.forEach(e => {
            errorMap.set(e.word, e);
        });

        errors.forEach(e => {
            if (errorMap.has(e.word)) {
                const existing = errorMap.get(e.word);
                existing.count = (existing.count || 1) + 1;
                existing.lastError = new Date().toISOString();
            } else {
                errorMap.set(e.word, {
                    ...e,
                    count: 1,
                    lastError: new Date().toISOString()
                });
            }
        });

        const allErrors = Array.from(errorMap.values());
        localStorage.setItem(KEYS.ERRORS, JSON.stringify(allErrors));
    } catch (e) {
        console.error('Error saving errors:', e);
    }
}

/**
 * Get error words
 * @returns {Array} - Array of error word objects
 */
export function getErrors() {
    try {
        const data = localStorage.getItem(KEYS.ERRORS);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error('Error reading errors:', e);
        return [];
    }
}

/**
 * Clear error history
 */
export function clearErrors() {
    try {
        localStorage.setItem(KEYS.ERRORS, JSON.stringify([]));
    } catch (e) {
        console.error('Error clearing errors:', e);
    }
}

/**
 * Get user statistics
 * @returns {Object} - Stats object
 */
export function getStats() {
    try {
        const data = localStorage.getItem(KEYS.STATS);
        return data ? JSON.parse(data) : {
            totalSessions: 0,
            totalWords: 0,
            correctWords: 0,
            accuracy: 0
        };
    } catch (e) {
        console.error('Error reading stats:', e);
        return { totalSessions: 0, totalWords: 0, correctWords: 0, accuracy: 0 };
    }
}

/**
 * Update statistics
 * @param {Object} sessionData - Session completion data
 */
export function updateStats(sessionData) {
    try {
        const stats = getStats();
        stats.totalSessions += 1;
        stats.totalWords += sessionData.totalWords;
        stats.correctWords += sessionData.correctWords;
        stats.accuracy = stats.totalWords > 0
            ? Math.round((stats.correctWords / stats.totalWords) * 100)
            : 0;

        localStorage.setItem(KEYS.STATS, JSON.stringify(stats));
    } catch (e) {
        console.error('Error updating stats:', e);
    }
}
