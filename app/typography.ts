import type { CSSProperties } from 'react';
export const fontIds = ['original', 'palatino', 'georgia', 'arial', 'verdana', 'trebuchet', 'courier', 'cambria', 'garamond', 'tahoma', 'consolas', 'system', 'inter', 'montserrat', 'nunito-sans', 'source-sans-3', 'source-serif-4', 'lora', 'eb-garamond', 'jetbrains-mono'] as const;
export type FontId = typeof fontIds[number];
export type Typography = { headings: FontId; body: FontId; labels: FontId };
export const defaultTypography: Typography = { headings: 'original', body: 'original', labels: 'original' };
export const fontOptions: { id: FontId; label: string; family: string }[] = [
  { id: 'original', label: 'Original del diseño', family: 'Arial, Helvetica, sans-serif' },
  { id: 'palatino', label: 'Palatino', family: 'Palatino, "Palatino Linotype", "Book Antiqua", Georgia, serif' },
  { id: 'georgia', label: 'Georgia', family: 'Georgia, "Times New Roman", serif' },
  { id: 'arial', label: 'Arial', family: 'Arial, Helvetica, sans-serif' },
  { id: 'verdana', label: 'Verdana', family: 'Verdana, Geneva, sans-serif' },
  { id: 'trebuchet', label: 'Trebuchet MS', family: '"Trebuchet MS", Arial, sans-serif' },
  { id: 'courier', label: 'Courier New', family: '"Courier New", Courier, monospace' },
  { id: 'cambria', label: 'Cambria', family: 'Cambria, Georgia, serif' },
  { id: 'garamond', label: 'Garamond', family: 'Garamond, "EB Garamond", Palatino, serif' },
  { id: 'tahoma', label: 'Tahoma', family: 'Tahoma, Verdana, sans-serif' },
  { id: 'consolas', label: 'Consolas', family: 'Consolas, Menlo, monospace' },
  { id: 'system', label: 'Sistema', family: 'system-ui, sans-serif' },
  { id: 'inter', label: 'Inter · web', family: '"Inter", Arial, sans-serif' },
  { id: 'montserrat', label: 'Montserrat · web', family: '"Montserrat", Arial, sans-serif' },
  { id: 'nunito-sans', label: 'Nunito Sans · web', family: '"Nunito Sans", Arial, sans-serif' },
  { id: 'source-sans-3', label: 'Source Sans 3 · web', family: '"Source Sans 3", Arial, sans-serif' },
  { id: 'source-serif-4', label: 'Source Serif 4 · web', family: '"Source Serif 4", Georgia, serif' },
  { id: 'lora', label: 'Lora · web', family: '"Lora", Georgia, serif' },
  { id: 'eb-garamond', label: 'EB Garamond · web', family: '"EB Garamond", Georgia, serif' },
  { id: 'jetbrains-mono', label: 'JetBrains Mono · web', family: '"JetBrains Mono", "Courier New", monospace' },
];
export function fontFamily(id: FontId, group: keyof Typography | 'display'): string {
  if (id === 'original') {
    if (group === 'labels') return '"Courier New", monospace';
    if (group === 'display') return '"Arial Black", Arial, Helvetica, sans-serif';
    return 'Arial, Helvetica, sans-serif';
  }
  return fontOptions.find(font => font.id === id)!.family;
}

export function sectionTypographyVariables(value?:Partial<Typography>):CSSProperties {
  const variables:Record<string,string>={};
  for(const group of ['headings','body','labels'] as const) {
    const font=value?.[group];
    if(font !== undefined) variables['--font-'+group]=fontFamily(font,group);
  }
  if(value?.headings !== undefined) variables['--font-display']=fontFamily(value.headings,'display');
  return variables as CSSProperties;
}
