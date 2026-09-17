export function printMathMarkdown(markdown: string) {
  return markdown.replace(/\$\$([\s\S]*?)\$\$/g, (_block, formula: string) => {
    const printFormula = formula.replace(/\\frac\b/g, '\\dfrac');
    return `\n\n$$\n${printFormula.trim()}\n$$\n\n`;
  });
}

export function normalizeMarkdownFormatting(markdown: string) {
  return markdown.replace(/\*\*([^\n*]*?\S)\s+\*\*/g, '**$1**');
}
