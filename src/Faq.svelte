<script lang="ts">
  import { faqGroups } from "./faq";
  import { reveal, segmented } from "./motion";

  let active = 0;
  $: group = faqGroups[active];
</script>

<section id="questions" class="questions" aria-labelledby="questions-title">
  <div class="wrap">
    <div class="questions-head" use:reveal>
      <h2 id="questions-title">Questions</h2>
      <div class="tabs bar" role="tablist" aria-label="Topics" use:segmented>
        {#each faqGroups as g, index}
          <button type="button" role="tab" id={`faq-tab-${g.id}`} aria-controls="faq-panel" aria-selected={active === index} on:click={() => (active = index)}>{g.label}</button>
        {/each}
      </div>
    </div>

    <div class="answers panel" use:reveal id="faq-panel" role="tabpanel" aria-labelledby={`faq-tab-${group.id}`}>
      {#each group.items as item, index (group.id + index)}
        <details name="faq" open={index === 0}>
          <summary>{item.q}</summary>
          <p>{item.a}</p>
          {#if item.link}
            <a href={item.link.href} target={item.link.href.startsWith("http") ? "_blank" : undefined} rel={item.link.href.startsWith("http") ? "noopener" : undefined}>{item.link.label}</a>
          {/if}
        </details>
      {/each}
    </div>

    <p class="still">Something else? Write to <a href="mailto:hello@launchdoor.studio?subject=Lofikofi">hello@launchdoor.studio</a>.</p>
  </div>
</section>
