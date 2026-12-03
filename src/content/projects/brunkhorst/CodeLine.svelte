<script lang="ts" module>
  const TOKEN = /(\/\/.*)|("[^"]*"(?=\s*:))|("[^"]*")|(\b\d+\b)/g;
  const INKS = ["comment", "plain", "string", "number"] as const;

  function paint(line: string) {
    const parts: [text: string, ink: (typeof INKS)[number]][] = [];
    let last = 0;
    for (const match of line.matchAll(TOKEN)) {
      if (match.index > last) parts.push([line.slice(last, match.index), "plain"]);
      const group = match.slice(1).findIndex((found) => found !== undefined);
      parts.push([match[0], INKS[group] ?? "plain"]);
      last = match.index + match[0].length;
    }
    if (last < line.length) parts.push([line.slice(last), "plain"]);
    return parts;
  }
</script>

<script lang="ts">
  let { line }: { line: string } = $props();
</script>

{#each paint(line) as [text, ink], i (i)}<span class={ink}>{text}</span>{/each}

<style>
  .plain {
    color: var(--text-secondary);
  }

  .string {
    color: var(--text);
  }

  .number {
    color: var(--glow);
  }

  .comment {
    color: var(--text-muted);
  }
</style>
