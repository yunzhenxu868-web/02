import { Student } from '../types';

/**
 * Parses raw text, CSV, or TSV into a clean list of Students.
 */
export function parseRosterInput(input: string): { students: Student[]; warnings: string[] } {
  const warnings: string[] = [];
  if (!input || !input.trim()) {
    return { students: [], warnings: ['輸入內容為空'] };
  }

  const lines = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { students: [], warnings: ['未找到任何學生資料'] };
  }

  // Detect if first line is a header
  const firstLine = lines[0];
  const isHeader =
    /姓名|name|student|座號|學號|編號|號碼/i.test(firstLine) &&
    (firstLine.includes(',') || firstLine.includes('\t') || firstLine.includes(';') || firstLine.split(/\s+/).length > 1);

  const dataLines = isHeader ? lines.slice(1) : lines;
  const parsedStudents: Student[] = [];
  const seenNames = new Set<string>();
  let duplicateCount = 0;

  dataLines.forEach((line, index) => {
    // Check if line contains delimiter: comma, semicolon, or tab
    let delimiter: string | RegExp = '\n';
    if (line.includes('\t')) delimiter = '\t';
    else if (line.includes(',')) delimiter = ',';
    else if (line.includes(';')) delimiter = ';';
    else delimiter = /\s+/;

    let parts = line
      .split(delimiter)
      .map((p) => p.replace(/^["']|["']$/g, '').trim())
      .filter(Boolean);

    if (parts.length === 0) return;

    let name = '';
    let seatNumber: string | number | undefined = undefined;

    if (parts.length === 1) {
      // Could be "01 王小明" or "1. 李小華" or simply "王小明"
      const matchNumberPrefix = parts[0].match(/^([0-9]{1,3})[\.\s、\-:]+(.+)$/);
      if (matchNumberPrefix) {
        seatNumber = matchNumberPrefix[1];
        name = matchNumberPrefix[2].trim();
      } else {
        name = parts[0];
      }
    } else {
      // Multiple columns: see which is likely number and which is name
      const firstIsNum = /^[0-9]+$/.test(parts[0]);
      const secondIsNum = /^[0-9]+$/.test(parts[1]);

      if (firstIsNum && !secondIsNum) {
        seatNumber = parts[0];
        name = parts[1];
      } else if (!firstIsNum && secondIsNum) {
        name = parts[0];
        seatNumber = parts[1];
      } else {
        // Default: column 1 is name or column 2 is name
        name = parts[0];
        if (parts[1]) seatNumber = parts[1];
      }
    }

    if (!name) return;

    if (seenNames.has(name)) {
      duplicateCount++;
    } else {
      seenNames.add(name);
    }

    parsedStudents.push({
      id: `std_${Date.now()}_${index}_${Math.random().toString(36).substring(2, 6)}`,
      name,
      seatNumber: seatNumber || index + 1,
    });
  });

  if (duplicateCount > 0) {
    warnings.push(`注意：名單中有 ${duplicateCount} 個同名姓名，已全數保留。`);
  }

  return { students: parsedStudents, warnings };
}

/**
 * Generate sample CSV string for download or template preview
 */
export function generateSampleCsv(): string {
  return `座號,姓名\n1,林冠宇\n2,陳美玲\n3,張家豪\n4,黃詩涵\n5,李宗憲\n6,王雅婷\n7,吳柏翰\n8,劉怡君\n9,蔡宗翰\n10,楊子萱`;
}
