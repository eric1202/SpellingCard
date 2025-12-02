/**
 * Analyze session results and provide feedback
 */

/**
 * Calculate average difficulty of words in session
 * @param {Array} words - Array of word objects
 * @returns {number} - Average difficulty (1-6)
 */
export function calculateDifficulty(words) {
    if (words.length === 0) return 0;
    const sum = words.reduce((acc, w) => acc + (w.difficulty || 3), 0);
    return Math.round((sum / words.length) * 10) / 10;
}

/**
 * Calculate completion rate
 * @param {number} correct - Number of correct answers
 * @param {number} total - Total number of questions
 * @returns {number} - Percentage (0-100)
 */
export function calculateCompletionRate(correct, total) {
    if (total === 0) return 0;
    return Math.round((correct / total) * 100);
}

/**
 * Analyze error patterns
 * @param {Array} errors - Array of error objects with {word, userAnswer, correctAnswer}
 * @returns {Object} - Analysis results
 */
export function analyzeErrors(errors) {
    if (errors.length === 0) {
        return {
            commonMistakes: [],
            patternIssues: [],
            suggestions: ['做得很好！继续保持！']
        };
    }

    const analysis = {
        commonMistakes: [],
        patternIssues: [],
        suggestions: []
    };

    // Track letter confusion
    const letterErrors = {};

    errors.forEach(error => {
        const { word, userAnswer, correctAnswer } = error;

        // Analyze character-by-character differences
        const maxLen = Math.max(word.length, (userAnswer || '').length);
        for (let i = 0; i < maxLen; i++) {
            const correct = word[i] || '';
            const user = (userAnswer || '')[i] || '';

            if (correct && user && correct !== user) {
                const key = `${user}→${correct}`;
                letterErrors[key] = (letterErrors[key] || 0) + 1;
            }
        }
    });

    // Find most common letter confusions
    const sortedErrors = Object.entries(letterErrors)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);

    if (sortedErrors.length > 0) {
        analysis.commonMistakes = sortedErrors.map(([pattern, count]) => ({
            pattern,
            count,
            description: `容易将 "${pattern.split('→')[0]}" 误写为 "${pattern.split('→')[1]}"`
        }));
    }

    // Analyze pattern types that caused errors
    const patternErrors = {};
    errors.forEach(error => {
        if (error.patternType) {
            patternErrors[error.patternType] = (patternErrors[error.patternType] || 0) + 1;
        }
    });

    const sortedPatterns = Object.entries(patternErrors)
        .sort((a, b) => b[1] - a[1]);

    if (sortedPatterns.length > 0) {
        const patternNames = {
            prefix: '前缀拼写',
            suffix: '后缀拼写',
            middle: '中间字母',
            single: '单个字母',
            multiple: '多个字母'
        };

        analysis.patternIssues = sortedPatterns.map(([type, count]) => ({
            type,
            count,
            description: `${patternNames[type] || type}部分错误较多`
        }));
    }

    // Generate suggestions
    const errorRate = errors.length;

    if (errorRate >= 15) {
        analysis.suggestions.push('建议降低难度，从更基础的词汇开始练习');
        analysis.suggestions.push('多听单词发音，培养语感');
    } else if (errorRate >= 10) {
        analysis.suggestions.push('注意单词的拼写规律，多做总结');
        analysis.suggestions.push('重点复习错误的单词');
    } else if (errorRate >= 5) {
        analysis.suggestions.push('整体表现不错，继续保持');
        analysis.suggestions.push('可以尝试更高难度的词汇');
    } else {
        analysis.suggestions.push('优秀！掌握得很好');
        analysis.suggestions.push('可以挑战更难的单词了');
    }

    if (analysis.commonMistakes.length > 0) {
        const topMistake = analysis.commonMistakes[0];
        analysis.suggestions.push(`特别注意 ${topMistake.description}`);
    }

    if (analysis.patternIssues.length > 0) {
        const topPattern = analysis.patternIssues[0];
        analysis.suggestions.push(`加强${topPattern.description}的练习`);
    }

    return analysis;
}

/**
 * Generate comprehensive session report
 * @param {Object} sessionData - Complete session data
 * @returns {Object} - Detailed report
 */
export function generateReport(sessionData) {
    const {
        words = [],
        results = [],
        correctCount = 0,
        totalCount = 0
    } = sessionData;

    const errors = results.filter(r => !r.correct);

    return {
        difficulty: calculateDifficulty(words),
        completionRate: calculateCompletionRate(correctCount, totalCount),
        totalWords: totalCount,
        correctWords: correctCount,
        errorWords: errors.length,
        errorAnalysis: analyzeErrors(errors),
        timestamp: new Date().toISOString()
    };
}

/**
 * Get difficulty level description
 * @param {number} difficulty - Difficulty number (1-6)
 * @returns {string} - Description in Chinese
 */
export function getDifficultyDescription(difficulty) {
    if (difficulty <= 2) return '基础词汇';
    if (difficulty <= 3) return '四级词汇';
    if (difficulty <= 4) return '四六级词汇';
    if (difficulty <= 5) return '六级词汇';
    return '高级词汇';
}

/**
 * Get performance level
 * @param {number} completionRate - Completion rate percentage
 * @returns {Object} - Level info with color and description
 */
export function getPerformanceLevel(completionRate) {
    if (completionRate >= 90) {
        return { level: '优秀', color: '#10b981', emoji: '🌟' };
    } else if (completionRate >= 75) {
        return { level: '良好', color: '#3b82f6', emoji: '👍' };
    } else if (completionRate >= 60) {
        return { level: '及格', color: '#f59e0b', emoji: '💪' };
    } else {
        return { level: '需加强', color: '#ef4444', emoji: '📚' };
    }
}
