import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
export const money = (value: number, currency = 'CDF') => new Intl.NumberFormat('fr-CD', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);
export const number = (value: number) => new Intl.NumberFormat('fr-FR').format(value);
export function exportCsv(rows: Record<string, unknown>[], filename: string) {
 if (!rows.length) return;
 const keys = Object.keys(rows[0]);
 const escape = (v: unknown) => '"' + String(v ?? '').replace(/^[=+@-]/, "'$&").replaceAll('"','""') + '"';
 const csv = '\uFEFF' + [keys.map(escape).join(';'), ...rows.map(row => keys.map(k => escape(row[k])).join(';'))].join('\r\n');
 const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
 const a = document.createElement('a'); a.href=url; a.download=filename; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000);
}
export function exportExcel(rows: Record<string, unknown>[], filename: string) {
 if (!rows.length) return;
 const workbook=XLSX.utils.book_new();
 const filteredRows=rows.map(({module,status,...row})=>row);
 XLSX.utils.book_append_sheet(workbook,XLSX.utils.json_to_sheet(filteredRows),'Étudiants');
 XLSX.writeFile(workbook,filename);
}
export function exportPdf(rows: Record<string, unknown>[], filename: string) {
 if (!rows.length) return;
 const doc=new jsPDF({orientation:'landscape'});
 const excludedColumns=new Set(['entity','createdAt','registration','module','status']);
 const keys=Object.keys(rows[0]).filter(key=>!excludedColumns.has(key));
 doc.setFontSize(14);doc.text('Liste des étudiants',14,15);
 autoTable(doc,{startY:21,head:[keys],body:rows.map(row=>keys.map(key=>String(row[key]??''))),styles:{fontSize:7},headStyles:{fillColor:[21,94,239]}});
 doc.save(filename);
}
