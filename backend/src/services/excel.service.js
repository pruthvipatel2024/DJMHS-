const writeXlsxFile = require('write-excel-file/node');
const readXlsxFile = require('read-excel-file/node');
const prisma = require('../config/db');

const toBuffer = async (output) => {
  const resolved = typeof output?.then === 'function' ? await output : output;
  if (Buffer.isBuffer(resolved)) return resolved;
  if (resolved && typeof resolved.toBuffer === 'function') {
    return await resolved.toBuffer();
  }
  if (resolved && typeof resolved.on === 'function') {
    return new Promise((resolve, reject) => {
      const chunks = [];
      resolved.on('data', (chunk) => chunks.push(chunk));
      resolved.on('end', () => resolve(Buffer.concat(chunks)));
      resolved.on('error', reject);
    });
  }
  throw new Error('Unexpected Excel output stream format.');
};

const normalizeHexColor = (hex, fallback = '#1E3A8A') => {
  if (!hex) return fallback;
  const clean = String(hex).replace(/^#/, '');
  const rgb = clean.length === 8 && clean.toUpperCase().startsWith('FF') ? clean.slice(2) : clean;
  return `#${rgb.slice(0, 6)}`;
};

const toCellText = (val) => {
  if (val === undefined || val === null) return '';
  if (val instanceof Date) return val.toISOString().split('T')[0];
  return String(val);
};

const buildSheetPayload = (columns = [], rows = [], headerColor = '#1E3A8A') => {
  const safeCols = columns.length > 0 ? columns : [{ header: 'Data', key: 'data' }];
  const headerHex = normalizeHexColor(headerColor);

  const headerRow = safeCols.map((col) => ({
    value: col.header || col.key || '',
    type: String,
    fontWeight: 'bold',
    fontSize: 11,
    color: '#FFFFFF',
    backgroundColor: headerHex,
    align: 'center',
    alignVertical: 'center',
    wrap: true,
    borderColor: '#0F172A',
    borderStyle: 'thin',
    height: 28,
  }));

  const dataRows = (rows || []).map((rowData, index) => {
    const isEven = (index + 2) % 2 === 0;
    const bg = isEven ? '#F8FAFC' : '#FFFFFF';
    return safeCols.map((col) => {
      const raw = rowData?.[col.key];
      const isNumber = typeof raw === 'number' && Number.isFinite(raw);
      return {
        value: raw === undefined || raw === null ? '' : (isNumber ? raw : toCellText(raw)),
        type: isNumber ? Number : String,
        fontSize: 10,
        color: '#1E293B',
        backgroundColor: bg,
        align: 'left',
        alignVertical: 'center',
        borderColor: '#E2E8F0',
        borderStyle: 'thin',
        height: 22,
      };
    });
  });

  const colWidths = safeCols.map((col) => {
    let maxLen = (col.header || col.key || '').toString().length;
    for (const rowData of rows || []) {
      const len = toCellText(rowData?.[col.key]).length;
      if (len > maxLen) maxLen = len;
    }
    return { width: Math.min(Math.max(maxLen + 5, 14), 48) };
  });

  return {
    data: [headerRow, ...dataRows],
    columns: colWidths,
  };
};

/**
 * Create a styled Excel workbook for exported institutional grids with auto-adjusted column width
 */
const exportToExcel = async (sheetName, columns, rows) => {
  const safeSheetName = (sheetName || 'Sheet1').replace(/[/\\?*:[\]]/g, '_').substring(0, 31);
  const { data, columns: colWidths } = buildSheetPayload(columns, rows, '#1E3A8A');

  return await toBuffer(
    writeXlsxFile(data, {
      columns: colWidths,
      sheet: safeSheetName,
      stickyRowsCount: 1,
      fontFamily: 'Calibri',
    })
  );
};

/**
 * Create a rich multi-sheet Excel workbook with customized tab colors and auto-dimensioned columns
 * @param {Array<{ sheetName: string, tabColor?: string, columns: Array<{header: string, key: string}>, rows: Array<any> }>} sheets
 */
const exportMultiSheetExcel = async (sheets) => {
  const safeSheets = (sheets && sheets.length > 0)
    ? sheets
    : [{ sheetName: 'Summary', columns: [{ header: 'Status', key: 'status' }], rows: [] }];

  const sheetObjects = safeSheets.map(({ sheetName, tabColor, columns, rows }, idx) => {
    const safeName = (sheetName || `Sheet_${idx + 1}`).replace(/[/\\?*:[\]]/g, '_').substring(0, 31);
    const { data, columns: colWidths } = buildSheetPayload(columns, rows, tabColor || '#1E3A8A');
    return {
      sheet: safeName,
      data,
      columns: colWidths,
      stickyRowsCount: 1,
    };
  });

  return await toBuffer(
    writeXlsxFile(sheetObjects, {
      fontFamily: 'Calibri',
    })
  );
};

const cellText = (row, index) => {
  const val = row?.[index];
  if (val === undefined || val === null) return '';
  if (val instanceof Date) return val.toISOString().split('T')[0];
  return String(val).trim();
};

/**
 * Parse and validate Student Excel file for Bulk Import & New Admissions
 */
const parseStudentBulkImport = async (filePath, adminUserId) => {
  const result = await readXlsxFile(filePath, { sheet: 1 });
  const rows = Array.isArray(result) && result[0] && Array.isArray(result[0].data)
    ? result[0].data
    : (Array.isArray(result) ? result : []);

  const rawRows = [];
  rows.forEach((row, idx) => {
    const rowNumber = idx + 1;
    if (rowNumber === 1) return; // Skip header

    const grNumber = cellText(row, 0) || null;
    const rollNumber = cellText(row, 1) || '01';
    const firstName = cellText(row, 2);
    const lastName = cellText(row, 3);
    const gender = cellText(row, 4) || 'Male';
    const dobStr = cellText(row, 5) || '2010-01-01';
    const standardName = cellText(row, 6) || 'Standard 10';
    const divisionName = cellText(row, 7) || 'A';
    const fatherName = cellText(row, 8);
    const motherName = cellText(row, 9);
    const parentPhone = cellText(row, 10);
    const parentEmail = cellText(row, 11);
    const address = cellText(row, 12) || 'Bhavnagar, Gujarat';
    const previousSchool = cellText(row, 13) || null;

    if (!grNumber && !firstName && !lastName && !parentPhone) return; // Skip blank rows

    rawRows.push({
      rowNumber,
      grNumber,
      rollNumber,
      firstName,
      lastName,
      gender,
      dobStr,
      standardName,
      divisionName,
      fatherName,
      motherName,
      parentPhone,
      parentEmail,
      address,
      previousSchool,
    });
  });

  // Fetch divisions and standards from DB
  const divisions = await prisma.division.findMany({
    include: { standard: true },
  });

  // Fetch existing GR numbers to detect duplicates
  const existingStudents = await prisma.student.findMany({
    select: { grNumber: true },
  });
  const existingGrSet = new Set(existingStudents.map((s) => s.grNumber));

  const validRows = [];
  const invalidRows = [];
  const duplicateRows = [];

  for (const item of rawRows) {
    const errors = [];

    if (!item.firstName) errors.push('First name is mandatory');
    if (!item.lastName) errors.push('Last name is mandatory');
    if (!item.parentPhone || item.parentPhone.length < 10) errors.push('Valid 10-digit parent contact number is required');

    // Duplicate GR Number check
    if (item.grNumber && existingGrSet.has(item.grNumber)) {
      duplicateRows.push({
        ...item,
        reason: `GR Number ${item.grNumber} already exists in database. Duplicate row rejected.`,
      });
      continue;
    }

    // Match division from DB
    const matchedDivision = divisions.find(
      (d) =>
        (d.standard.name.toLowerCase() === item.standardName.toLowerCase() ||
         d.standard.name.toLowerCase().includes(item.standardName.toLowerCase())) &&
        d.name.toLowerCase() === item.divisionName.toLowerCase()
    ) || divisions[0];

    if (errors.length > 0) {
      invalidRows.push({
        ...item,
        reason: errors.join('; '),
      });
    } else {
      validRows.push({
        ...item,
        divisionId: matchedDivision?.id || null,
        divisionLabel: matchedDivision ? `${matchedDivision.standard.name} — Div ${matchedDivision.name}` : 'Default Division',
      });
    }
  }

  // Create an ImportJob record in PostgreSQL
  const importJob = await prisma.importJob.create({
    data: {
      entity: 'STUDENT',
      status: 'PROCESSING',
      importedById: adminUserId || 'system',
      successCount: validRows.length,
      failedCount: invalidRows.length + duplicateRows.length,
    },
  });

  return {
    importJobId: importJob.id,
    totalRows: rawRows.length,
    validRows,
    invalidRows,
    duplicateRows,
  };
};

module.exports = {
  exportToExcel,
  exportMultiSheetExcel,
  parseStudentBulkImport,
};
