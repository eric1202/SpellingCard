<script>
  export let isCorrect = true;
  export let show = false;
  
  $: icon = isCorrect ? '✓' : '✗';
  $: animationClass = isCorrect ? 'success' : 'error';
</script>

{#if show}
  <div class="feedback {animationClass}">
    <div class="feedback-icon">{icon}</div>
  </div>
{/if}

<style>
  .feedback {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 1000;
    pointer-events: none;
  }
  
  .feedback-icon {
    font-size: 6rem;
    font-weight: 800;
    border-radius: 50%;
    width: 150px;
    height: 150px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: var(--shadow-lg);
  }
  
  .success .feedback-icon {
    background: var(--gradient-success);
    color: white;
    animation: successPop 0.6s ease;
  }
  
  .error .feedback-icon {
    background: var(--gradient-error);
    color: white;
    animation: errorShake 0.6s ease;
  }
  
  @keyframes successPop {
    0% {
      opacity: 0;
      transform: scale(0.5);
    }
    50% {
      opacity: 1;
      transform: scale(1.2);
    }
    100% {
      opacity: 0;
      transform: scale(1);
    }
  }
  
  @keyframes errorShake {
    0%, 100% {
      opacity: 0;
      transform: translateX(0);
    }
    10%, 30%, 50%, 70%, 90% {
      opacity: 1;
      transform: translateX(-10px);
    }
    20%, 40%, 60%, 80% {
      opacity: 1;
      transform: translateX(10px);
    }
  }
</style>
