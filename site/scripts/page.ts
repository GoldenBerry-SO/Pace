// ABOUTME: The small behaviours every page shares: sections fade in once when first seen, a prompt block copies its
// ABOUTME: text, and the docs sidebar opens on phones. Each one leaves the page readable when it does not run.

// Scroll reveal: flip data-reveal-shown when an element enters the viewport. Once shown, it stays shown.
const revealed = document.querySelectorAll('[data-reveal], [data-reveal-stagger]');
if (revealed.length) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    for (const element of revealed) element.setAttribute('data-reveal-shown', '');
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-reveal-shown', '');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' },
    );
    for (const element of revealed) observer.observe(element);
  }
}

document.addEventListener('click', (event) => {
  const target = event.target as Element | null;

  // PromptBlock copy.
  const copy = target?.closest('[data-prompt-copy]');
  if (copy) {
    const body = document.getElementById(copy.getAttribute('data-prompt-copy') ?? '');
    if (!body || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(body.innerText)
      .then(() => {
        copy.setAttribute('data-copied', '');
        const label = copy.querySelector('.prompt-block-copy-label');
        const original = label?.textContent ?? null;
        if (label) label.textContent = 'Copied';
        setTimeout(() => {
          copy.removeAttribute('data-copied');
          if (label && original) label.textContent = original;
        }, 1600);
      })
      .catch(() => {});
    return;
  }

  // The docs sidebar, folded behind a button on phones.
  const toggle = target?.closest('.subpage-sidebar-toggle');
  if (toggle) {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  }
});
