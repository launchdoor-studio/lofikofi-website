<script lang="ts">
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import Plus from "@lucide/svelte/icons/plus";
  import { faqGroups } from "./faq";

  let active = 0;
  $: group = faqGroups[active];
</script>

<section id="faq" class="faq section-paper">
  <div class="section-inner faq-grid reveal">
    <aside class="faq-side">
      <p class="eyebrow">QUESTIONS, ANSWERED</p>
      <h2>Good questions.<br/>Straight answers.</h2>

      <div class="faq-topics" role="tablist" aria-label="FAQ topics">
        {#each faqGroups as g, index}
          <button type="button" role="tab" id={`faq-tab-${g.id}`} aria-controls="faq-panel" aria-selected={active === index} class:active={active === index} on:click={() => active = index}>
            <span><strong>{g.label}</strong><small>{g.blurb}</small></span>
            <b>{g.items.length}</b>
          </button>
        {/each}
      </div>

      <a class="faq-help" href="https://github.com/maskedsyntax/lofikofi/issues" target="_blank" rel="noopener">
        <span><strong>Still wondering?</strong><small>Ask on GitHub</small></span>
        <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
      </a>
    </aside>

    <div class="faq-panel" id="faq-panel" role="tabpanel" aria-labelledby={`faq-tab-${group.id}`}>
      {#key active}
        <ol class="faq-list">
          {#each group.items as item, index}
            <li>
              <details name="faq" open={index === 0}>
                <summary><span class="faq-num">{String(index + 1).padStart(2, "0")}</span><span class="faq-q">{item.q}</span><span class="faq-toggle"><Plus size={16} strokeWidth={2} aria-hidden="true" /></span></summary>
                <div class="faq-answer">
                  <p>{item.a}</p>
                  {#if item.link}
                    <a href={item.link.href} target={item.link.href.startsWith("http") ? "_blank" : undefined} rel={item.link.href.startsWith("http") ? "noopener" : undefined}>{item.link.label} <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" /></a>
                  {/if}
                </div>
              </details>
            </li>
          {/each}
        </ol>
      {/key}
    </div>
  </div>
</section>
