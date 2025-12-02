<script>
  import { createEventDispatcher } from 'svelte';
  import WordBadge from './WordBadge.svelte';
  import FeedbackAnimation from './FeedbackAnimation.svelte';
  import { audioService } from '../lib/audioService.js';
  import { generatePattern } from '../lib/wordGenerator.js';
  import { isFavorite, addFavorite, removeFavorite } from '../lib/storage.js';
  
  export let word = null;
  
  const dispatch = createEventDispatcher();
  
  let userInput = '';
  let pattern = null;
  let showFeedback = false;
  let isCorrect = false;
  let isPlaying = false;
  let isFav = false;
  let hasAnswered = false;
  
  $: if (word) {
    resetCard();
  }
  
  function resetCard() {
    userInput = '';
    hasAnswered = false;
    showFeedback = false;
    if (word) {
      pattern = generatePattern(word.word, word.patternType);
      isFav = isFavorite(word.word);
    }
  }
  
  async function playAudio() {
    if (!word || isPlaying) return;
    
    isPlaying = true;
    try {
      await audioService.speak(word.word);
    } catch (e) {
      console.error('Audio playback failed:', e);
    } finally {
      isPlaying = false;
    }
  }
  
  function checkAnswer() {
    if (!pattern || hasAnswered || !userInput.trim()) return;
    
    hasAnswered = true;
    const correct = userInput.toLowerCase().trim() === pattern.answer.toLowerCase();
    isCorrect = correct;
    showFeedback = true;
    
    // Hide feedback after animation
    setTimeout(() => {
      showFeedback = false;
      // Auto-advance to next word after a short delay
      setTimeout(() => {
        dispatch('answer', {
          word: word.word,
          correct,
          userAnswer: userInput,
          correctAnswer: pattern.answer,
          patternType: word.patternType
        });
      }, 300);
    }, 600);
  }
  
  function handleKeyPress(e) {
    if (e.key === 'Enter' && !hasAnswered) {
      checkAnswer();
    }
  }
  
  function toggleFavorite() {
    if (!word) return;
    
    if (isFav) {
      removeFavorite(word.word);
      isFav = false;
    } else {
      addFavorite(word);
      isFav = true;
    }
  }
</script>

{#if word && pattern}
  <div class="spelling-card card card-glass fade-in">
    <div class="card-header">
      <h2 class="word-display">{pattern.display}</h2>
      <button 
        class="btn-icon favorite-btn {isFav ? 'favorited' : ''}"
        on:click={toggleFavorite}
        title={isFav ? '取消收藏' : '收藏单词'}
      >
        {isFav ? '★' : '☆'}
      </button>
    </div>
    
    <div class="word-info">
      <p class="translation">{word.translation}</p>
      <div class="word-types">
        {#each word.type as type}
          <WordBadge {type} />
        {/each}
      </div>
      {#if word.phonetic}
        <p class="phonetic">{word.phonetic}</p>
      {/if}
    </div>
    
    <div class="audio-section">
      <button 
        class="btn-primary btn-audio"
        on:click={playAudio}
        disabled={isPlaying}
      >
        <span class="audio-icon">{isPlaying ? '🔊' : '🔈'}</span>
        <span>{isPlaying ? '播放中...' : '播放发音'}</span>
      </button>
    </div>
    
    <div class="input-section">
      <input
        type="text"
        bind:value={userInput}
        on:keypress={handleKeyPress}
        placeholder="请输入缺失的字母..."
        disabled={hasAnswered}
        class="spell-input {hasAnswered ? (isCorrect ? 'correct' : 'incorrect') : ''}"
        autofocus
      />
      {#if hasAnswered && !isCorrect}
        <p class="answer-hint">正确答案: <strong>{pattern.answer}</strong></p>
      {/if}
    </div>
    
    {#if !hasAnswered}
      <button 
        class="btn-primary btn-submit"
        on:click={checkAnswer}
        disabled={!userInput.trim()}
      >
        提交答案
      </button>
    {/if}
  </div>
  
  <FeedbackAnimation {isCorrect} show={showFeedback} />
{/if}

<style>
  .spelling-card {
    max-width: 600px;
    margin: 0 auto;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: var(--spacing-md);
  }
  
  .word-display {
    font-family: 'Poppins', monospace;
    font-size: 3rem;
    font-weight: 800;
    letter-spacing: 0.5rem;
    background: var(--gradient-primary);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
  }
  
  .favorite-btn {
    background: var(--bg-tertiary);
    color: var(--text-muted);
    font-size: 1.5rem;
    transition: all var(--transition-base);
  }
  
  .favorite-btn:hover {
    background: var(--bg-secondary);
    transform: scale(1.1);
  }
  
  .favorite-btn.favorited {
    color: #fbbf24;
    background: rgba(245, 158, 11, 0.2);
  }
  
  .word-info {
    margin-bottom: var(--spacing-lg);
  }
  
  .translation {
    font-size: 1.25rem;
    color: var(--text-secondary);
    margin-bottom: var(--spacing-sm);
  }
  
  .word-types {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-bottom: var(--spacing-sm);
  }
  
  .phonetic {
    font-size: 1rem;
    color: var(--text-muted);
    font-style: italic;
  }
  
  .audio-section {
    margin-bottom: var(--spacing-lg);
  }
  
  .btn-audio {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    font-size: 1.125rem;
  }
  
  .audio-icon {
    font-size: 1.5rem;
    animation: pulse 2s infinite;
  }
  
  .input-section {
    margin-bottom: var(--spacing-md);
  }
  
  .spell-input {
    font-size: 1.5rem;
    text-align: center;
    font-weight: 600;
    letter-spacing: 0.25rem;
    text-transform: lowercase;
  }
  
  .spell-input.correct {
    border-color: var(--success);
    background: rgba(16, 185, 129, 0.1);
  }
  
  .spell-input.incorrect {
    border-color: var(--error);
    background: rgba(239, 68, 68, 0.1);
    animation: shake 0.4s ease;
  }
  
  .answer-hint {
    margin-top: var(--spacing-sm);
    padding: var(--spacing-sm);
    background: rgba(239, 68, 68, 0.1);
    border-left: 4px solid var(--error);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
  }
  
  .answer-hint strong {
    color: var(--error);
    font-size: 1.125rem;
  }
  
  .btn-submit {
    width: 100%;
    font-size: 1.125rem;
    padding: 1rem;
  }
  
  @media (max-width: 768px) {
    .word-display {
      font-size: 2rem;
      letter-spacing: 0.25rem;
    }
    
    .spell-input {
      font-size: 1.25rem;
    }
  }
</style>
