<script>
  export let type = 'noun'; // noun, verb, adjective, adverb, etc.
  
  const badgeClass = `badge badge-${type.toLowerCase()}`;
</script>

<span class={badgeClass}>
  {type}
</span>

<style>
  span {
    animation: scaleIn 0.3s ease;
  }
</style>
