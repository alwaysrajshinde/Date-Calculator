import type { SavedCalculation } from '../types';
import { generateICSContent } from './dateEngine';

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportCalculationsCSV(items: SavedCalculation[]): string {
  const header = ['Tool', 'Title', 'Summary', 'Saved At'];
  const escapeCell = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const rows = items.map((item) => [
    escapeCell(item.tab),
    escapeCell(item.title),
    escapeCell(item.summary),
    escapeCell(new Date(item.timestamp).toISOString()),
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function exportCalculationsMarkdown(items: SavedCalculation[]): string {
  const lines = ['# mydateCalculater Export', ''];
  for (const item of items) {
    lines.push(`- **${item.title}** (${item.tab}): ${item.summary}`);
  }
  return lines.join('\n');
}

export function downloadICSFile(title: string, dateISO: string, timeHHMM = '09:00') {
  const ics = generateICSContent(title, dateISO, timeHHMM);
  if (!ics) return;
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'event';
  downloadTextFile(`${slug}-${dateISO}.ics`, ics, 'text/calendar;charset=utf-8');
}
