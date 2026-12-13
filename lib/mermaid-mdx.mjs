function walk(node, visit) {
  visit(node);
  node.children?.forEach(child => walk(child, visit));
}

function extractTitle(meta) {
  if (typeof meta !== 'string' || !meta.trim()) return undefined;
  const match = /\btitle=(?:"([^"]*)"|'([^']*)')/u.exec(meta);
  return match?.[1] ?? match?.[2];
}

/** Convert fenced ```mermaid blocks into <Mermaid chart="..." /> MDX nodes. */
export function remarkMermaid() {
  return tree => {
    walk(tree, node => {
      if (!Array.isArray(node.children)) return;
      for (let i = 0; i < node.children.length; i += 1) {
        const child = node.children[i];
        if (child?.type !== 'code' || child.lang?.toLowerCase() !== 'mermaid') continue;
        const attributes = [
          { type: 'mdxJsxAttribute', name: 'chart', value: child.value ?? '' },
        ];
        const title = extractTitle(child.meta);
        if (title) {
          attributes.push({ type: 'mdxJsxAttribute', name: 'title', value: title });
        }
        node.children[i] = {
          type: 'mdxJsxFlowElement',
          name: 'Mermaid',
          attributes,
          children: [],
          data: { _mdxExplicitJsx: true },
        };
      }
    });
  };
}
