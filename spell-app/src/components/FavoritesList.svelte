<script>
  import { createEventDispatcher } from 'svelte';
  import { onMount } from 'svelte';
  import WordBadge from './WordBadge.svelte';
  import { getFavorites, removeFavorite, clearFavorites } from '../lib/storage.js';
  import { audioService } from '../lib/audioService.js';
  
  const dispatch = createEventDispatcher();
  
  let favorites = [];
  let playingWord = null;
  
  onMount(() => {
    loadFavorites();
  });
  
  function loadFavorites() {
    favorites = getFavorites();
  }
  
  function handleRemove(word) {
    removeFavorite(word);
    loadFavorites();
  }
  
  function handleClearAll() {
    if (confirm('确定要清空所有收藏吗？')) {
      clearFavorites();
      loadFavorites();
    }
  }
  
  function handleTest(word) {
    dispatch('test', { word });
  }
  
  function handleBack() {
    dispatch('back');
  }
  
  async function playWord(word) {
    if (playingWord === word) return;
    
    playingWord = word;
    try {
      await audioService.speak(word);
    } catch (e) {
      console.error('Audio failed:', e);
    } finally {
      playingWord = null;
    }
  }
</script>

<div class="favorites-view fade-in">
  <div class="favorites-header">
    <button class="btn-secondary btn-back" on:click={handleBack}>
      ← 返回
    </button>
    <h1>⭐ 我的收藏</h1>
    {#if favorites.length > 0}
      <button class="btn-secondary btn-clear" on:click={handleClearAll}>
        清空收藏
      </button>
    {/if}
  </div>
  
  {#if favorites.length === 0}
    <div class="empty-state card card-glass">
      <div class="empty-icon">📝</div>
      <h2>还没有收藏的单词</h2>
      <p>在练习过程中点击星标按钮即可收藏单词</p>
      <button class="btn-primary" on:click={handleBack}>
        开始练习
      </button>
    </div>
  {:else}
    <div class="favorites-stats card card-glass">
      <div class="stat">
        <span class="stat-label">收藏总数</span>
        <span class="stat-value">{favorites.length}</span>
      </div>
    </div>
    
    <div class="favorites-grid">
      {#each favorites as fav, index (fav.word)}
        <div class="favorite-card card card-glass slide-in" style="animation-delay: {index * 0.05}s">
          <div class="card-content">
            <div class="word-header">
              <h3 class="word">{fav.word}</h3>
              <button 
                class="btn-icon btn-audio-small"
                on:click={() => playWord(fav.word)}
                disabled={playingWord === fav.word}
              >
                {playingWord === fav.word ? '🔊' : '🔈'}
              </button>
            </div>
            
            <p class="translation">{fav.translation}</p>
            
            <div class="word-types">
              {#each fav.type as type}
                <WordBadge {type} />
              {/each}
            </div>
            
            {#if fav.phonetic}
              <p class="phonetic">{fav.phonetic}</p>
            {/if}
            
            <div class="card-actions">
              <button 
                class="btn-primary btn-test"
                on:click={() => handleTest(fav)}
              >
                测试
              </button>
              <button 
                class="btn-secondary btn-remove"
                on:click={() => handleRemove(fav.word)}
              >
                移除
              </button>
            </div>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .favorites-view {
    max-width: 1000px;
    margin: 0 auto;
  }
  
  .favorites-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--spacing-xl);
    gap: var(--spacing-md);
  }
  
  .favorites-header h1 {
    flex: 1;
    text-align: center;
    margin: 0;
  }
  
  .btn-back,
  .btn-clear {
    white-space: nowrap;
  }
  
  .empty-state {
    text-align: center;
    padding: var(--spacing-xl);
  }
  
  .empty-icon {
    font-size: 5rem;
    margin-bottom: var(--spacing-md);
  }
  
  .empty-state h2 {
    margin-bottom: var(--spacing-sm);
  }
  
  .empty-state p {
    color: var(--text-muted);
    margin-bottom: var(--spacing-lg);
  }
  
  .favorites-stats {
    margin-bottom: var(--spacing-lg);
    padding: var(--spacing-md);
  }
  
  .stat {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .stat-label {
    font-size: 1rem;
    color: var(--text-secondary);
  }
  
  .stat-value {
    font-size: 1.5rem;
    font-weight: 700;
    background: var(--gradient-primary);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  
  .favorites-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: var(--spacing-md);
  }
  
  .favorite-card {
    transition: all var(--transition-base);
  }
  
  .card-content {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
  }
  
  .word-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--spacing-sm);
  }
  
  .word {
    font-size: 1.5rem;
    font-weight: 700;
    background: var(--gradient-primary);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
  }
  
  .btn-audio-small {
    background: var(--bg-tertiary);
    width: 2.5rem;
    height: 2.5rem;
    font-size: 1.25rem;
  }
  
  .translation {
    font-size: 1rem;
    color: var(--text-secondary);
    margin: 0;
  }
  
  .word-types {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  
  .phonetic {
    font-size: 0.875rem;
    color: var(--text-muted);
    font-style: italic;
    margin: 0;
  }
  
  .card-actions {
    display: flex;
    gap: var(--spacing-sm);
    margin-top: var(--spacing-sm);
  }
  
  .btn-test,
  .btn-remove {
    flex: 1;
    padding: 0.625rem;
    font-size: 0.875rem;
  }
  
  @media (max-width: 768px) {
    .favorites-header {
      flex-direction: column;
      align-items: stretch;
    }
    
    .favorites-header h1 {
      order: -1;
      text-align: center;
    }
    
    .favorites-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
