<script>
  import './app.css';
  import SpellingCard from './components/SpellingCard.svelte';
  import ProgressBar from './components/ProgressBar.svelte';
  import ResultsView from './components/ResultsView.svelte';
  import FavoritesList from './components/FavoritesList.svelte';
  import { wordDatabase } from './lib/wordDatabase.js';
  import { generateSession } from './lib/wordGenerator.js';
  import { getErrors, saveSession, saveErrors, updateStats } from './lib/storage.js';
  
  // View states
  const VIEWS = {
    HOME: 'home',
    PRACTICE: 'practice',
    RESULTS: 'results',
    FAVORITES: 'favorites'
  };
  
  let currentView = VIEWS.HOME;
  let currentSession = [];
  let currentIndex = 0;
  let sessionResults = [];
  
  $: currentWord = currentSession[currentIndex] || null;
  $: progress = currentIndex;
  $: totalWords = currentSession.length;
  
  function startNewSession() {
    // Get previous errors for targeted practice
    const errors = getErrors();
    const errorWords = errors
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map(e => wordDatabase.find(w => w.word === e.word))
      .filter(Boolean);
    
    // Generate new session
    currentSession = generateSession(wordDatabase, 20, errorWords);
    currentIndex = 0;
    sessionResults = [];
    currentView = VIEWS.PRACTICE;
  }
  
  function handleAnswer(event) {
    const result = event.detail;
    sessionResults.push(result);
    
    // Move to next word or show results
    if (currentIndex < currentSession.length - 1) {
      currentIndex++;
    } else {
      showResults();
    }
  }
  
  function showResults() {
    // Calculate results
    const correctCount = sessionResults.filter(r => r.correct).length;
    const errors = sessionResults.filter(r => !r.correct);
    
    // Save session data
    const sessionData = {
      words: currentSession,
      results: sessionResults,
      correctCount,
      totalCount: sessionResults.length
    };
    
    saveSession(sessionData);
    updateStats({
      totalWords: sessionResults.length,
      correctWords: correctCount
    });
    
    // Save errors for future targeted practice
    if (errors.length > 0) {
      const errorWords = errors.map(e => 
        currentSession.find(w => w.word === e.word)
      ).filter(Boolean);
      saveErrors(errorWords);
    }
    
    currentView = VIEWS.RESULTS;
  }
  
  function showFavorites() {
    currentView = VIEWS.FAVORITES;
  }
  
  function backToHome() {
    currentView = VIEWS.HOME;
  }
  
  function handleTestFavorite(event) {
    const { word } = event.detail;
    // Create a single-word session
    currentSession = [word];
    currentIndex = 0;
    sessionResults = [];
    currentView = VIEWS.PRACTICE;
  }
  
  // Get session data for results view
  $: sessionData = currentView === VIEWS.RESULTS ? {
    words: currentSession,
    results: sessionResults,
    correctCount: sessionResults.filter(r => r.correct).length,
    totalCount: sessionResults.length
  } : null;
</script>

<main>
  {#if currentView === VIEWS.HOME}
    <div class="home-view fade-in">
      <div class="hero">
        <h1 class="hero-title">✨ 单词拼写练习</h1>
        <p class="hero-subtitle">通过科学的练习方法，提升英语拼写能力</p>
      </div>
      
      <div class="features">
        <div class="feature-card card card-glass scale-in">
          <div class="feature-icon">📚</div>
          <h3>丰富词库</h3>
          <p>涵盖CET-6及以下词汇，难度分级清晰</p>
        </div>
        
        <div class="feature-card card card-glass scale-in" style="animation-delay: 0.1s">
          <div class="feature-icon">🎯</div>
          <h3>多种模式</h3>
          <p>前缀、后缀、中间、单字母、多字母五种拼写模式</p>
        </div>
        
        <div class="feature-card card card-glass scale-in" style="animation-delay: 0.2s">
          <div class="feature-icon">🔊</div>
          <h3>真人发音</h3>
          <p>标准英语发音，培养语感</p>
        </div>
        
        <div class="feature-card card card-glass scale-in" style="animation-delay: 0.3s">
          <div class="feature-icon">📊</div>
          <h3>智能分析</h3>
          <p>错误分析与针对性练习建议</p>
        </div>
      </div>
      
      <div class="home-actions">
        <button class="btn-primary btn-start" on:click={startNewSession}>
          <span class="btn-icon">🚀</span>
          <span>开始练习</span>
        </button>
        <button class="btn-secondary btn-favorites" on:click={showFavorites}>
          <span class="btn-icon">⭐</span>
          <span>我的收藏</span>
        </button>
      </div>
    </div>
  {:else if currentView === VIEWS.PRACTICE}
    <div class="practice-view">
      <div class="practice-header">
        <button class="btn-secondary btn-exit" on:click={backToHome}>
          ← 退出练习
        </button>
        <ProgressBar current={progress} total={totalWords} />
      </div>
      
      <SpellingCard 
        word={currentWord} 
        on:answer={handleAnswer}
      />
    </div>
  {:else if currentView === VIEWS.RESULTS}
    <ResultsView 
      {sessionData}
      on:newSession={startNewSession}
    />
  {:else if currentView === VIEWS.FAVORITES}
    <FavoritesList 
      on:back={backToHome}
      on:test={handleTestFavorite}
    />
  {/if}
</main>

<style>
  main {
    min-height: 100vh;
    padding: var(--spacing-md);
  }
  
  /* Home View */
  .home-view {
    max-width: 1000px;
    margin: 0 auto;
  }
  
  .hero {
    text-align: center;
    padding: var(--spacing-xl) 0;
    margin-bottom: var(--spacing-xl);
  }
  
  .hero-title {
    font-size: 3.5rem;
    margin-bottom: var(--spacing-md);
    animation: fadeIn 0.8s ease;
  }
  
  .hero-subtitle {
    font-size: 1.5rem;
    color: var(--text-secondary);
    animation: fadeIn 1s ease;
  }
  
  .features {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-xl);
  }
  
  .feature-card {
    text-align: center;
    padding: var(--spacing-lg);
  }
  
  .feature-icon {
    font-size: 3rem;
    margin-bottom: var(--spacing-md);
  }
  
  .feature-card h3 {
    font-size: 1.25rem;
    margin-bottom: var(--spacing-sm);
  }
  
  .feature-card p {
    color: var(--text-muted);
    font-size: 0.875rem;
    line-height: 1.5;
  }
  
  .home-actions {
    display: flex;
    justify-content: center;
    gap: var(--spacing-md);
    flex-wrap: wrap;
  }
  
  .btn-start,
  .btn-favorites {
    font-size: 1.25rem;
    padding: 1rem 2rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  
  .btn-start .btn-icon,
  .btn-favorites .btn-icon {
    font-size: 1.5rem;
  }
  
  /* Practice View */
  .practice-view {
    max-width: 800px;
    margin: 0 auto;
  }
  
  .practice-header {
    margin-bottom: var(--spacing-xl);
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
  }
  
  .btn-exit {
    align-self: flex-start;
  }
  
  @media (max-width: 768px) {
    .hero-title {
      font-size: 2.5rem;
    }
    
    .hero-subtitle {
      font-size: 1.125rem;
    }
    
    .features {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .home-actions {
      flex-direction: column;
    }
    
    .btn-start,
    .btn-favorites {
      width: 100%;
      justify-content: center;
    }
  }
</style>
