// Word generation with spelling patterns
export const PATTERN_TYPES = {
    PREFIX: 'prefix',      // 前缀 - hide first few letters
    MIDDLE: 'middle',      // 中间 - hide middle letters
    SUFFIX: 'suffix',      // 后缀 - hide last few letters
    SINGLE: 'single',      // 单个 - hide single random letter
    MULTIPLE: 'multiple'   // 多个 - hide multiple random letters
};

/**
 * Generate a spelling pattern for a word
 * @param {string} word - The word to create pattern for
 * @param {string} patternType - Type of pattern from PATTERN_TYPES
 * @returns {Object} - { display: string with blanks, answer: string, blanks: array of positions }
 */
export function generatePattern(word, patternType) {
    const len = word.length;
    let blanks = [];

    switch (patternType) {
        case PATTERN_TYPES.PREFIX:
            // Hide first 2-3 letters
            const prefixCount = Math.min(Math.floor(len * 0.3), 3);
            blanks = Array.from({ length: prefixCount }, (_, i) => i);
            break;

        case PATTERN_TYPES.SUFFIX:
            // Hide last 2-3 letters
            const suffixCount = Math.min(Math.floor(len * 0.3), 3);
            blanks = Array.from({ length: suffixCount }, (_, i) => len - suffixCount + i);
            break;

        case PATTERN_TYPES.MIDDLE:
            // Hide middle letters
            const start = Math.floor(len * 0.3);
            const end = Math.ceil(len * 0.7);
            blanks = Array.from({ length: end - start }, (_, i) => start + i);
            break;

        case PATTERN_TYPES.SINGLE:
            // Hide one random letter (not first or last)
            if (len > 2) {
                const pos = Math.floor(Math.random() * (len - 2)) + 1;
                blanks = [pos];
            } else {
                blanks = [0];
            }
            break;

        case PATTERN_TYPES.MULTIPLE:
            // Hide 3-5 random letters
            const count = Math.min(Math.max(3, Math.floor(len * 0.4)), 5);
            const positions = new Set();
            while (positions.size < count && positions.size < len) {
                positions.add(Math.floor(Math.random() * len));
            }
            blanks = Array.from(positions).sort((a, b) => a - b);
            break;

        default:
            blanks = [0];
    }

    // Create display string with underscores for blanks
    const display = word.split('').map((char, i) =>
        blanks.includes(i) ? '_' : char
    ).join('');

    // Get the answer (letters that should be filled in)
    const answer = blanks.map(i => word[i]).join('');

    return {
        display,
        answer: answer.toLowerCase(),
        blanks,
        fullWord: word
    };
}

/**
 * Get random pattern type
 */
export function getRandomPatternType() {
    const types = Object.values(PATTERN_TYPES);
    return types[Math.floor(Math.random() * types.length)];
}

/**
 * Generate a session of words with patterns
 * @param {Array} wordPool - Pool of word objects to choose from
 * @param {number} count - Number of words to generate
 * @param {Array} errorWords - Words from previous errors (for targeted practice)
 * @returns {Array} - Array of word objects with patterns
 */
export function generateSession(wordPool, count = 20, errorWords = []) {
    const session = [];

    // 1/5 of words should be from previous errors if available
    const errorCount = Math.min(Math.floor(count / 5), errorWords.length);
    const newCount = count - errorCount;

    // Add error words
    if (errorCount > 0) {
        const shuffledErrors = [...errorWords].sort(() => Math.random() - 0.5);
        session.push(...shuffledErrors.slice(0, errorCount));
    }

    // Add new words
    const availableWords = wordPool.filter(w =>
        !errorWords.find(e => e.word === w.word)
    );
    const shuffled = [...availableWords].sort(() => Math.random() - 0.5);
    session.push(...shuffled.slice(0, newCount));

    // Shuffle the final session
    const finalSession = session.sort(() => Math.random() - 0.5);

    // Add patterns to each word
    return finalSession.map(word => ({
        ...word,
        patternType: getRandomPatternType(),
        pattern: null // Will be generated when needed
    }));
}

/**
 * Check if user's answer is correct
 * @param {string} userAnswer - User's input
 * @param {string} correctAnswer - Correct answer
 * @returns {boolean}
 */
export function checkAnswer(userAnswer, correctAnswer) {
    return userAnswer.toLowerCase().trim() === correctAnswer.toLowerCase().trim();
}

/**
 * Validate full word spelling
 * @param {string} userInput - User's full word input
 * @param {string} correctWord - Correct full word
 * @returns {boolean}
 */
export function validateFullWord(userInput, correctWord) {
    return userInput.toLowerCase().trim() === correctWord.toLowerCase().trim();
}
