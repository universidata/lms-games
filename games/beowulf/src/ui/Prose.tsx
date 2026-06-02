// The single audited spot for rendering first-party authored HTML prose
// (<span class="oe">, <em class="kenning">, etc.). Content is trusted (authored
// in content/), not user input.
export function Prose({ html, className = 'prose' }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
