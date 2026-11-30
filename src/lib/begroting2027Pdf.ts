import { BCD_LETTERHEAD_JPEG } from "./bcdLetterheadPdf";
import type { Begroting2027Snapshot } from './begroting2027Concept.server';

// Local export of the already authorized snapshot; no upload or public PDF URL.
export function createBegroting2027Pdf(b: Begroting2027Snapshot): Uint8Array {
  const hex = (s: string) => Array.from(s.replace(/[–—]/g, '-').replace(/\u202f/g, ' ')).map(c => {
    const v = c === '€' ? 128 : c.charCodeAt(0);
    return (v <= 255 ? v : 63).toString(16).padStart(2, '0');
  }).join('');
  const pages: string[] = [];
  let ops: string[] = [];
  let y = 0;
  const text = (s: string, x: number, top: number, size = 10, bold = false) => {
    ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf 0.09 0.12 0.19 rg 1 0 0 1 ${x} ${842-top} Tm <${hex(s)}> Tj ET`);
  };
  let rowHeight = 20;
  const right = (value: string, edge: number, top: number, size = 10, bold = false) => {
    // Helvetica figures have equal widths; decimal/group separators are half-width.
    const width = Array.from(value).reduce((sum, c) => sum + (/[., ]/.test(c) ? 0.278 : 0.556) * size, 0);
    text(value, edge - width, top, size, bold);
  };
  const amount = (n: number, top: number, bold = false, euroX = 452, edge = 545) => {
    text('€', euroX, top, 10, bold);
    right(new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n), edge, top, 10, bold);
  };
  const line = () => ops.push(`0.82 0.84 0.86 RG 0.5 w 42 ${842-y+12} m 553 ${842-y+12} l S`);
  const heading = (s: string) => {
    y += 5;
    ops.push(`q 0.95 0.95 0.95 rg 42 ${842-y-6} 511 23 re f Q`);
    text(s, 50, y, 11, true); y += 22;
  };
  const row = (label: string, value: number, bold = false) => {
    text(label, 50, y, 10, bold); amount(value, y, bold); y += rowHeight;
  };
  const start = (subtitle: string) => {
    ops = ['q 595 0 0 842 0 0 cm /Letterhead Do Q'];
    text('Begroting 2027', 42, 135, 20, true);
    text(`Concept - ${b.peildatum}`, 42, 154, 9);
    text(subtitle, 42, 180, 13, true);
    y = 204;
  };
  const finish = () => {
    ops.push('q 1 1 1 rg 535 27 24 20 re f Q');
    text(String(pages.length + 1), 546, 804, 8);
    pages.push(ops.join('\n'));
  };
  const income = b.inkomsten.reduce((s, l) => s + l.budgeted, 0);
  const expenses = b.uitgaven.reduce((s, c) => s + c.lines.reduce((t, l) => t + l.budgeted, 0), 0);
  const closing = b.verwachtBeginsaldo2027 + income - expenses;
  start('Inkomsten en middelenbalans');
  b.inkomsten.forEach(l => row(l.name, l.budgeted));
  line(); row('Totaal inkomsten', income, true);
  heading('Contributieraming 2027');
  text('Staffel',50,y,10,true); text('Leden/groepen',225,y,10,true); text('Jaartarief',345,y,10,true); text('Inkomsten',475,y,10,true); y+=24;
  b.rows.forEach(r=>{text(r.label,50,y);right(String(r.count),292,y);amount(r.amount,y,false,340,426);amount(r.count*r.amount,y);y+=22;});
  text(`${b.totalGroups} leden/groepen - ${b.leden.reduce((s,l)=>s+l.shops,0)} coffeeshops`,50,y,10,true); y+=20;
  heading('Begrote uitgaven');
  b.uitgaven.forEach(c=>row(c.name,c.lines.reduce((s,l)=>s+l.budgeted,0)));
  line();row('Totaal begrote uitgaven',expenses,true);
  heading('Middelenbalans');
  text('Post',50,y,9,true);text('Besteding',350,y,9,true);text('Middelen',492,y,9,true);y+=20;
  const balanceRow = (label: string, spending: number | null, resources: number | null, bold = false) => {
    text(label,50,y,9,bold);
    if (spending !== null) amount(spending,y,bold,325,425);
    if (resources !== null) amount(resources,y,bold,452,545);
    y+=18;
  };
  balanceRow('Verwacht banksaldo 31-12-2026',null,b.verwachtBeginsaldo2027);
  b.inkomsten.forEach(l=>balanceRow(l.name,null,l.budgeted));
  balanceRow('Begrote uitgaven',expenses,null);
  balanceRow('Algemene reserve',b.reserve.begin,null);
  balanceRow('Groeiende reservering onvoorzien',b.reserve.toevoeging,null);
  balanceRow('Extra reserve',closing-b.reserve.eind,null);
  line();balanceRow('Totaal',expenses+b.reserve.eind+(closing-b.reserve.eind),b.verwachtBeginsaldo2027+income,true);
  finish();
  start('Uitgavenbegroting');
  rowHeight = 17;
  b.uitgaven.forEach(c=>{
    heading(c.name);
    c.lines.forEach(l=>row(l.name,l.budgeted));
  });
  line();row('Totaal begrote uitgaven',expenses,true);
  text('Personeelskosten zijn een voorlopige raming; werkgeverskosten 2027 zijn nog niet definitief.',42,771,8);
  finish();
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [5 0 R 7 0 R] /Count 2 >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
  ];
  pages.forEach((p,i)=>{
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Letterhead 9 0 R >> >> /Contents ${6+i*2} 0 R >>`);
    objects.push(`<< /Length ${p.length} >>\nstream\n${p}\nendstream`);
  });
  const jpeg = Array.from(atob(BCD_LETTERHEAD_JPEG), c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('') + '>';
  objects.push(`<< /Type /XObject /Subtype /Image /Width 1241 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCIIHexDecode /DCTDecode] /Length ${jpeg.length} >>\nstream\n${jpeg}\nendstream`);
  let pdf = '%PDF-1.4\n'; const offsets = [0];
  objects.forEach((o,i)=>{offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;});
  const xref=pdf.length;
  pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach(o=>pdf+=`${String(o).padStart(10,'0')} 00000 n \n`);
  pdf+=`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}

export function downloadBegroting2027Pdf(b: Begroting2027Snapshot) {
  const bytes = createBegroting2027Pdf(b);
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url; a.download = 'BCD-conceptbegroting-2027.pdf';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
