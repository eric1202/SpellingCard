<script>
  export let current = 0;
  export let total = 20;
  
  $: percentage = total > 0 ? (current / total) * 100 : 0;
</script>

<div class="progress-container">
  <div class="progress-info">
    <span class="progress-text">进度</span>
    <span class="progress-count">{current} / {total}</span>
  </div>
  <div class="progress-bar">
    <div class="progress-fill" style="width: {percentage}%"></div>
  </div>
</div>

<style>
  .progress-container {
    width: 100%;
    animation: fadeIn 0.5s ease;
  }
  
  .progress-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
  }
  
  .progress-text {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  
  .progress-count {
    font-size: 1rem;
    font-weight: 700;
    background: var(--gradient-primary);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
</style>
