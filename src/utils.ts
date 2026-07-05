import { Participant, Group } from "./types";

/**
 * Parses raw text input (comma-separated, newline-separated, or CSV formatted)
 * into a structured list of participants.
 */
export function parseParticipants(text: string): Participant[] {
  if (!text || !text.trim()) return [];

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) return [];

  // Check if it's likely a CSV with a header row
  const firstLine = lines[0];
  const delimiter = firstLine.includes(",") ? "," : firstLine.includes("\t") ? "\t" : null;

  if (!delimiter) {
    // If no delimiter, treat each line as a single participant name
    return lines.map((line, index) => {
      // Clean up optional quotes
      const cleanName = line.replace(/^["']|["']$/g, "").trim();
      return {
        id: `p-${index}-${Date.now()}`,
        name: cleanName,
      };
    });
  }

  // Handle CSV/TSV format
  const parseCSVLine = (line: string, delim: string): string[] => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"' || char === "'") {
        inQuotes = !inQuotes;
      } else if (char === delim && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result.map(v => v.replace(/^["']|["']$/g, ""));
  };

  const headers = parseCSVLine(lines[0], delimiter).map((h) => h.toLowerCase().trim());
  const hasHeader = headers.some((h) => 
    h.includes("name") || h.includes("姓名") || h.includes("email") || h.includes("郵") || h.includes("department") || h.includes("部門") || h.includes("部门")
  );

  let dataLines = lines;
  let nameIndex = 0;
  let deptIndex = -1;
  let emailIndex = -1;

  if (hasHeader) {
    dataLines = lines.slice(1);
    
    // Find name column
    nameIndex = headers.findIndex((h) => h.includes("name") || h.includes("姓名") || h.includes("名字") || h.includes("員工") || h.includes("员工"));
    if (nameIndex === -1) nameIndex = 0; // Default to first col

    // Find department column
    deptIndex = headers.findIndex((h) => h.includes("dept") || h.includes("部門") || h.includes("部门") || h.includes("組別") || h.includes("组"));
    
    // Find email column
    emailIndex = headers.findIndex((h) => h.includes("email") || h.includes("郵") || h.includes("邮") || h.includes("信箱"));
  }

  const list: Participant[] = [];
  dataLines.forEach((line, index) => {
    const columns = parseCSVLine(line, delimiter);
    if (columns.length === 0 || !columns[nameIndex]) return;

    const name = columns[nameIndex].trim();
    if (!name) return;

    const department = deptIndex !== -1 && columns[deptIndex] ? columns[deptIndex].trim() : undefined;
    const email = emailIndex !== -1 && columns[emailIndex] ? columns[emailIndex].trim() : undefined;

    // Put other columns into extra details
    const extra: Record<string, string> = {};
    if (hasHeader) {
      headers.forEach((header, colIdx) => {
        if (colIdx !== nameIndex && colIdx !== deptIndex && colIdx !== emailIndex && columns[colIdx]) {
          extra[columns[colIdx]] = columns[colIdx];
        }
      });
    }

    list.push({
      id: `p-${index}-${Date.now()}`,
      name,
      department,
      email,
      extra: Object.keys(extra).length > 0 ? extra : undefined,
    });
  });

  return list;
}

/**
 * Fisher-Yates Shuffling Algorithm
 */
export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Split participants into groups by group size (e.g. 5 people per group)
 */
export function divideByGroupSize(participants: Participant[], size: number, balanceRemainder = true): Group[] {
  if (participants.length === 0 || size <= 0) return [];

  const shuffled = shuffleArray(participants);
  const total = shuffled.length;
  
  // Basic chunking
  const groupsCount = Math.ceil(total / size);
  const groups: Group[] = Array.from({ length: groupsCount }, (_, i) => ({
    id: `g-${i}-${Date.now()}`,
    name: `第 ${i + 1} 組`,
    members: [],
  }));

  let memberIdx = 0;
  for (let g = 0; g < groupsCount; g++) {
    const currentGroupSize = (balanceRemainder && g === groupsCount - 1) 
      ? total - memberIdx // Take remaining
      : size;
    
    for (let s = 0; s < currentGroupSize && memberIdx < total; s++) {
      groups[g].members.push(shuffled[memberIdx++]);
    }
  }

  // Smart balancing: If the last group has only 1 person, and we have multiple groups,
  // distribute this person to the first group, or merge if suitable.
  if (balanceRemainder && groups.length > 1 && groups[groups.length - 1].members.length === 1) {
    const lastMember = groups[groups.length - 1].members[0];
    groups.pop(); // Remove the lonely group
    groups[0].members.push(lastMember); // Add member to first group
  }

  return groups;
}

/**
 * Split participants into a fixed number of groups (e.g. 4 groups in total)
 */
export function divideByGroupsCount(participants: Participant[], count: number): Group[] {
  if (participants.length === 0 || count <= 0) return [];

  const shuffled = shuffleArray(participants);
  const groups: Group[] = Array.from({ length: count }, (_, i) => ({
    id: `g-${i}-${Date.now()}`,
    name: `第 ${i + 1} 組`,
    members: [],
  }));

  // Distribute one by one to ensure equal sizes
  shuffled.forEach((participant, idx) => {
    const groupIdx = idx % count;
    groups[groupIdx].members.push(participant);
  });

  return groups;
}
