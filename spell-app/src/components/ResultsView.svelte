<script>
  import { createEventDispatcher } from 'svelte';
  import { generateReport, getDifficultyDescription, getPerformanceLevel } from '../lib/analytics.js';
  
  export let sessionData = null;
  
  const dispatch = createEventDispatcher();
  
  let report = null;
  
  $: if (sessionData) {
    report = generateReport(sessionData);
  }
  
  $: performanceLevel = report ? getPerformanceLevel(report.completionRate) : null;
  $: difficultyDesc = report ? getDifficultyDescription(report.difficulty) : '';
  
  function startNewSession() {
    dispatch('newSession');
  }
</script>

{#if report}
  <div class="results-view fade-in">
    <div class="results-header">
      <h1>🎉 测试完成！</h1>
      <p class="subtitle">本轮测试结果分析</p>
    </div>
    
    <div class="stats-grid">
      <!-- Performance Card -->
      <div class="stat-card card card-glass scale-in">
        <div class="stat-icon" style="background: {performanceLevel.color}20; color: {performanceLevel.color}">
          {performanceLevel.emoji}
        </div>
        <h3>综合评价</h3>
        <div class="stat-value" style="color: {performanceLevel.color}">
          {performanceLevel.level}
        </div>
        <div class="stat-detail">
          完成率: {report.completionRate}%
        </div>
      </div>
      
      <!-- Difficulty Card -->
      <div class="stat-card card card-glass scale-in" style="animation-delay: 0.1s">
        <div class="stat-icon" style="background: var(--primary)20; color: var(--primary)">
          📚
        </div>
        <h3>词汇难度</h3>
        <div class="stat-value">
          {difficultyDesc}
        </div>
        <div class="stat-detail">
          难度系数: {report.difficulty}/6
        </div>
      </div>
      
      <!-- Correct Count Card -->
      <div class="stat-card card card-glass scale-in" style="animation-delay: 0.2s">
        <div class="stat-icon" style="background: var(--success)20; color: var(--success)">
          ✓
        </div>
        <h3>正确数量</h3>
        <div class="stat-value">
          {report.correctWords}
        </div>
        <div class="stat-detail">
          共 {report.totalWords} 个单词
        </div>
      </div>
      
      <!-- Error Count Card -->
      <div class="stat-card card card-glass scale-in" style="animation-delay: 0.3s">
        <div class="stat-icon" style="background: var(--error)20; color: var(--error)">
          ✗
        </div>
        <h3>错误数量</h3>
        <div class="stat-value">
          {report.errorWords}
        </div>
        <div class="stat-detail">
          需要加强练习
        </div>
      </div>
    </div>
    
    <!-- Error Analysis -->
    {#if report.errorAnalysis && report.errorWords > 0}
      <div class="analysis-section card card-glass slide-in">
        <h2>📊 错误分析</h2>
        
        {#if report.errorAnalysis.commonMistakes.length > 0}
          <div class="analysis-block">
            <h3>常见错误</h3>
            <ul class="mistake-list">
              {#each report.errorAnalysis.commonMistakes as mistake}
                <li>
                  <span class="mistake-pattern">{mistake.pattern}</span>
                  <span class="mistake-desc">{mistake.description}</span>
                  <span class="mistake-count">×{mistake.count}</span>
                </li>
              {/each}
            </ul>
          </div>
        {/if}
        
        {#if report.errorAnalysis.patternIssues.length > 0}
          <div class="analysis-block">
            <h3>题型分析</h3>
            <ul class="pattern-list">
              {#each report.errorAnalysis.patternIssues as issue}
                <li>
                  <span class="pattern-desc">{issue.description}</span>
                  <span class="pattern-count">{issue.count} 次错误</span>
                </li>
              {/each}
            </ul>
          </div>
        {/if}
        
        <div class="analysis-block">
          <h3>💡 改进建议</h3>
          <ul class="suggestion-list">
            {#each report.errorAnalysis.suggestions as suggestion}
              <li>{suggestion}</li>
            {/each}
          </ul>
        </div>
      </div>
    {:else}
      <div class="analysis-section card card-glass slide-in">
        <h2>🌟 完美表现！</h2>
        <p class="perfect-message">
          全部答对！你已经完全掌握了这些单词。继续保持，挑战更高难度吧！
        </p>
      </div>
    {/if}
    
    <div class="action-buttons">
      <button class="btn-primary btn-large" on:click={startNewSession}>
        <span class="btn-icon">🚀</span>
        <span>开始新一轮测试</span>
      </button>
    </div>
  </div>
{/if}

<style>
  .results-view {
    max-width: 900px;
    margin: 0 auto;
  }
  
  .results-header {
    text-align: center;
    margin-bottom: var(--spacing-xl);
  }
  
  .results-header h1 {
    font-size: 3rem;
    margin-bottom: var(--spacing-sm);
  }
  
  .subtitle {
    font-size: 1.25rem;
    color: var(--text-secondary);
  }
  
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-xl);
  }
  
  .stat-card {
    text-align: center;
    padding: var(--spacing-lg);
  }
  
  .stat-icon {
    width: 4rem;
    height: 4rem;
    border-radius: var(--radius-md);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
    margin: 0 auto var(--spacing-md);
  }
  
  .stat-card h3 {
    font-size: 1rem;
    color: var(--text-muted);
    margin-bottom: var(--spacing-sm);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  
  .stat-value {
    font-size: 2rem;
    font-weight: 800;
    margin-bottom: var(--spacing-xs);
  }
  
  .stat-detail {
    font-size: 0.875rem;
    color: var(--text-muted);
  }
  
  .analysis-section {
    margin-bottom: var(--spacing-xl);
  }
  
  .analysis-section h2 {
    margin-bottom: var(--spacing-md);
  }
  
  .analysis-block {
    margin-bottom: var(--spacing-lg);
  }
  
  .analysis-block:last-child {
    margin-bottom: 0;
  }
  
  .analysis-block h3 {
    font-size: 1.125rem;
    color: var(--text-secondary);
    margin-bottom: var(--spacing-sm);
  }
  
  .mistake-list,
  .pattern-list,
  .suggestion-list {
    list-style: none;
    padding: 0;
  }
  
  .mistake-list li,
  .pattern-list li {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    padding: var(--spacing-sm);
    background: var(--bg-secondary);
    border-radius: var(--radius-sm);
    margin-bottom: var(--spacing-xs);
  }
  
  .mistake-pattern {
    font-family: monospace;
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--error);
    background: rgba(239, 68, 68, 0.1);
    padding: 0.25rem 0.5rem;
    border-radius: var(--radius-sm);
  }
  
  .mistake-desc {
    flex: 1;
    color: var(--text-secondary);
  }
  
  .mistake-count {
    font-weight: 700;
    color: var(--text-muted);
  }
  
  .pattern-desc {
    flex: 1;
    color: var(--text-secondary);
  }
  
  .pattern-count {
    font-weight: 600;
    color: var(--warning);
  }
  
  .suggestion-list li {
    padding: var(--spacing-sm) var(--spacing-md);
    background: var(--bg-secondary);
    border-left: 4px solid var(--accent);
    border-radius: var(--radius-sm);
    margin-bottom: var(--spacing-xs);
    color: var(--text-secondary);
  }
  
  .suggestion-list li::before {
    content: '💡 ';
    margin-right: 0.5rem;
  }
  
  .perfect-message {
    font-size: 1.25rem;
    color: var(--text-secondary);
    text-align: center;
    padding: var(--spacing-lg);
  }
  
  .action-buttons {
    display: flex;
    justify-content: center;
    gap: var(--spacing-md);
  }
  
  .btn-large {
    font-size: 1.25rem;
    padding: 1rem 2rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  
  .btn-large .btn-icon {
    font-size: 1.5rem;
  }
  
  @media (max-width: 768px) {
    .results-header h1 {
      font-size: 2rem;
    }
    
    .stats-grid {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .btn-large {
      font-size: 1rem;
      padding: 0.875rem 1.5rem;
    }
  }
</style>
