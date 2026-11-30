import { BCD_LETTERHEAD_JPEG } from "./bcdLetterheadPdf";
import type { Begroting2027Snapshot } from './begroting2027Concept.server';

// Local export of the already authorized snapshot; no upload or public PDF URL.
export function createBegroting2027Pdf(b: Begroting2027Snapshot): Uint8Array {
  const money = (n: number) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(n);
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
  const line = () => ops.push(`0.85 0.87 0.90 RG 0.5 w 42 ${842-y+12} m 553 ${842-y+12} l S`);
  const heading = (s: string) => { y += 8; text(s, 42, y, 11, true); y += 18; };
  const row = (label: string, amount: number, bold = false) => {
    text(label, 42, y, 10, bold); text(money(amount), 462, y, 10, bold); y += 16;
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
  text('Staffel',42,y,10,true); text('Leden/groepen',220,y,10,true); text('Jaartarief',345,y,10,true); text('Inkomsten',462,y,10,true); y+=22;
  b.rows.forEach(r=>{text(r.label,42,y);text(String(r.count),250,y);text(money(r.amount),345,y);text(money(r.count*r.amount),462,y);y+=22;});
  text(`${b.totalGroups} leden/groepen - ${b.leden.reduce((s,l)=>s+l.shops,0)} coffeeshops`,42,y,10,true); y+=20;
  heading('Begrote uitgaven');
  b.uitgaven.forEach(c=>row(c.name,c.lines.reduce((s,l)=>s+l.budgeted,0)));
  line();row('Totaal begrote uitgaven',expenses,true);
  heading('Middelenbalans');
  row('Verwacht beginsaldo 2027',b.verwachtBeginsaldo2027);
  row('Verwacht eindsaldo 2027',closing,true);
  row(`Reserve: ${money(b.reserve.begin)} + ${money(b.reserve.toevoeging)}`,b.reserve.eind);
  text('Inclusief groeiend onvoorzien',42,y-7,8); y+=9;
  row('Extra reserve',closing-b.reserve.eind);
  finish();
  start('Uitgavenbegroting');
  b.uitgaven.forEach(c=>{
    heading(c.name);
    c.lines.forEach(l=>row(l.name,l.budgeted));
  });
  line();row('Totaal begrote uitgaven',expenses,true);
  text('Personeelskosten zijn een voorlopige raming; werkgeverskosten 2027 zijn nog niet definitief.',42,754,9);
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
