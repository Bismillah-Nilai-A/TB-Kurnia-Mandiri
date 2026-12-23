/**
 * Generator file Excel (.xlsx) murni berbasis OpenXML & ZIP (tanpa dependensi eksternal)
 * agar hasil ekspor terbaca rapi di Microsoft Excel (locale Indonesia maupun US/Global),
 * Google Sheets, dan LibreOffice Calc tanpa masalah pemisah kolom CSV (, vs ;).
 */

export type ExcelCellValue = string | number | boolean | null | undefined;

export interface ExcelSummarySpec {
  /** Label pada kolom pertama baris ringkasan (default: "TOTAL") */
  label?: string;
  /** Indeks kolom (0-based) yang dijumlahkan otomatis */
  sumColumnIndices: number[];
}

export interface ExcelExportOptions {
  filename: string;
  sheetName?: string;
  title?: string;
  subtitle?: string;
  headers: string[];
  rows: ExcelCellValue[][];
  /** Indeks kolom angka yang diformat sebagai angka integer (#,##0). Default: otomatis dari isi sel number. */
  numericColumnIndices?: number[];
  summary?: ExcelSummarySpec;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");
}

function colLetter(colIndex: number): string {
  let n = colIndex + 1;
  let result = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

function sanitizeSheetName(name: string): string {
  const cleaned = name.replace(/[\\/*?:[\]]/g, " ").trim();
  return (cleaned || "Laporan").slice(0, 31);
}

interface ZipEntryInput {
  name: string;
  data: Uint8Array;
}

function createStoredZip(entries: ZipEntryInput[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const crc = crc32(data);

    // Local file header (30 bytes + nameBytes)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // signature
    lv.setUint16(4, 20, true); // version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // STORE (no compression)
    lv.setUint16(10, 0, true); // mod time
    lv.setUint16(12, 0x5421, true); // mod date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // extra length
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    // Central directory header (46 bytes + nameBytes)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalSize);
  let pos = 0;
  for (const part of localParts) {
    out.set(part, pos);
    pos += part.length;
  }
  for (const part of centralParts) {
    out.set(part, pos);
    pos += part.length;
  }
  out.set(eocd, pos);
  return out;
}

function makeInlineStrCell(ref: string, text: string, styleIdx: number): string {
  return `<c r="${ref}" t="inlineStr" s="${styleIdx}"><is><t>${escapeXml(text)}</t></is></c>`;
}

function makeNumberCell(ref: string, value: number, styleIdx: number): string {
  const safeNum = Number.isFinite(value) ? value : 0;
  return `<c r="${ref}" t="n" s="${styleIdx}"><v>${safeNum}</v></c>`;
}

export function buildXlsxBytes(options: ExcelExportOptions): Uint8Array {
  const encoder = new TextEncoder();
  const sheetName = sanitizeSheetName(options.sheetName || "Laporan");
  const colCount = Math.max(1, options.headers.length);

  // Hitung lebar kolom otomatis dari header & isi data
  const colWidths = options.headers.map((h, idx) => {
    let maxLen = String(h || "").length;
    for (const row of options.rows) {
      const val = row[idx];
      if (val !== null && val !== undefined) {
        const s =
          typeof val === "number"
            ? val.toLocaleString("id-ID")
            : String(val);
        if (s.length > maxLen) maxLen = s.length;
      }
    }
    if (options.summary?.sumColumnIndices.includes(idx)) {
      const totalVal = options.rows.reduce(
        (acc, r) => acc + (typeof r[idx] === "number" ? Number(r[idx]) : 0),
        0
      );
      const totalLen = totalVal.toLocaleString("id-ID").length + 2;
      if (totalLen > maxLen) maxLen = totalLen;
    }
    return Math.min(44, Math.max(12, maxLen + 4));
  });

  const colsXml = colWidths
    .map(
      (w, idx) =>
        `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`
    )
    .join("");

  const sheetRows: string[] = [];
  let currentRowNum = 1;

  if (options.title) {
    sheetRows.push(
      `<row r="${currentRowNum}" ht="22" customHeight="1">${makeInlineStrCell(
        `A${currentRowNum}`,
        options.title,
        1
      )}</row>`
    );
    currentRowNum++;
  }

  if (options.subtitle) {
    sheetRows.push(
      `<row r="${currentRowNum}" ht="18" customHeight="1">${makeInlineStrCell(
        `A${currentRowNum}`,
        options.subtitle,
        2
      )}</row>`
    );
    currentRowNum++;
  }

  if (options.title || options.subtitle) {
    currentRowNum++; // baris kosong pemisah
  }

  // Baris header tabel
  const headerCells = options.headers
    .map((h, idx) =>
      makeInlineStrCell(`${colLetter(idx)}${currentRowNum}`, String(h ?? ""), 3)
    )
    .join("");
  sheetRows.push(
    `<row r="${currentRowNum}" ht="22" customHeight="1">${headerCells}</row>`
  );
  const firstDataRowNum = currentRowNum + 1;
  currentRowNum++;

  // Baris data
  for (const row of options.rows) {
    const cells: string[] = [];
    for (let idx = 0; idx < colCount; idx++) {
      const ref = `${colLetter(idx)}${currentRowNum}`;
      const val = row[idx];
      if (typeof val === "number") {
        cells.push(makeNumberCell(ref, val, 5));
      } else {
        cells.push(
          makeInlineStrCell(ref, val === null || val === undefined ? "-" : String(val), 4)
        );
      }
    }
    sheetRows.push(`<row r="${currentRowNum}">${cells.join("")}</row>`);
    currentRowNum++;
  }

  // Baris total jika summary diset dan minimal ada 1 baris data
  if (options.summary && options.rows.length > 0) {
    const lastDataRowNum = currentRowNum - 1;
    const sumSet = new Set(options.summary.sumColumnIndices);
    const totalCells: string[] = [];
    for (let idx = 0; idx < colCount; idx++) {
      const ref = `${colLetter(idx)}${currentRowNum}`;
      if (idx === 0 && !sumSet.has(0)) {
        totalCells.push(
          makeInlineStrCell(ref, options.summary.label || "TOTAL", 6)
        );
      } else if (sumSet.has(idx)) {
        const col = colLetter(idx);
        const totalVal = options.rows.reduce(
          (acc, r) => acc + (typeof r[idx] === "number" ? Number(r[idx]) : 0),
          0
        );
        const safeNum = Number.isFinite(totalVal) ? totalVal : 0;
        totalCells.push(
          `<c r="${ref}" t="n" s="7"><f>SUM(${col}${firstDataRowNum}:${col}${lastDataRowNum})</f><v>${safeNum}</v></c>`
        );
      } else {
        totalCells.push(makeInlineStrCell(ref, "", 6));
      }
    }
    sheetRows.push(
      `<row r="${currentRowNum}" ht="20" customHeight="1">${totalCells.join("")}</row>`
    );
  }

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${escapeXml(sheetName)}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="4">
    <font><sz val="10"/><color rgb="FF1E293B"/><name val="Calibri"/></font>
    <font><b/><sz val="13"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><sz val="10"/><color rgb="FF475569"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
  </fonts>
  <fills count="4">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>
  </fills>
  <borders count="3">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FF94A3B8"/></left>
      <right style="thin"><color rgb="FF94A3B8"/></right>
      <top style="medium"><color rgb="FF64748B"/></top>
      <bottom style="medium"><color rgb="FF64748B"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="8">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
    <xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="3" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="3" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="3" fontId="3" fillId="3" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
</styleSheet>`;

  const worksheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="18"/>
  <cols>${colsXml}</cols>
  <sheetData>${sheetRows.join("")}</sheetData>
</worksheet>`;

  return createStoredZip([
    { name: "[Content_Types].xml", data: encoder.encode(contentTypesXml) },
    { name: "_rels/.rels", data: encoder.encode(relsXml) },
    { name: "xl/workbook.xml", data: encoder.encode(workbookXml) },
    { name: "xl/_rels/workbook.xml.rels", data: encoder.encode(workbookRelsXml) },
    { name: "xl/styles.xml", data: encoder.encode(stylesXml) },
    { name: "xl/worksheets/sheet1.xml", data: encoder.encode(worksheetXml) },
  ]);
}

export function triggerXlsxDownload(options: ExcelExportOptions): void {
  const bytes = buildXlsxBytes(options);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${options.filename}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

export interface ExcelMetaOptions {
  sheetName?: string;
  title?: string;
  subtitle?: string;
  summary?: ExcelSummarySpec;
}

export function formatIsoDateCell(val: unknown): string {
  if (!val) return "-";
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str || "-";
  return d.toISOString().slice(0, 10);
}

export async function downloadExcelCSV(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>,
  meta?: ExcelMetaOptions
) {
  triggerXlsxDownload({
    filename,
    sheetName: meta?.sheetName || "Laporan",
    title: meta?.title || `CV Kurnia Mandiri - ${filename.replace(/_/g, " ")}`,
    subtitle:
      meta?.subtitle ||
      `Diunduh pada ${new Date().toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })}`,
    headers,
    rows,
    summary: meta?.summary,
  });

  const { logAktivitas } = await import("./supabase");
  await logAktivitas({
    modul: "Ekspor Excel",
    aktivitas: `Unduh Excel ${filename}`.slice(0, 95),
  });
}
