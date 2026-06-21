import fs from "fs";
import path from "path";
import { readFile, utils } from "xlsx";

export interface MenuItem {
  name: string;
  kcal: number | null;
  source?: string;
}

const workbookPath = path.join(process.cwd(), "NguyenTatThanh_menu.xlsx");
// console.log(workbookPath);

function normalizeMenuName(value: string): string {
  return value
    .replace(/\r?\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseKcal(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === "string") {
    const text = value.replace(/\s+/g, "").replace(/,/g, ".");
    const match = text.match(/-?\d+(?:\.\d+)?/);
    if (match) {
      const parsed = Number.parseFloat(match[0]);
      return Number.isFinite(parsed) ? parsed : null;
    }
  }

  return null;
}

function findHeaderRow(rows: Array<unknown[]>): { menuIndex: number; kcalIndex: number; dataStart: number } | null {
  for (let rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex];
    if (!Array.isArray(row)) continue;

    const normalized = row.map((value) => {
      if (typeof value !== "string") return "";
      return value.toLowerCase().normalize("NFC");
    });

    const menuIndex = normalized.findIndex((cell) => cell.includes("Thực Đơn") || cell.includes("thuc don"));
    const kcalIndex = normalized.findIndex((cell) => cell.includes("kcal") || cell.includes("đl kcal") || cell.includes("định lượng kcal") || cell.includes("dinh luong kcal") || cell.includes("đl kcal") || cell.includes("Định lượng Kcal"));

    if (menuIndex >= 0 && kcalIndex >= 0) {
      return {
        menuIndex,
        kcalIndex,
        dataStart: rowIndex + 1,
      };
    }

    if (menuIndex >= 0) {
      for (let next = rowIndex + 1; next <= rowIndex + 3 && next < rows.length; next += 1) {
        const nextRow = rows[next];
        if (!Array.isArray(nextRow)) continue;

        const nextNormalized = nextRow.map((value) => {
          if (typeof value !== "string") return "";
          return value.toLowerCase().normalize("NFC");
        });

        const nextKcalIndex = nextNormalized.findIndex((cell) => cell.includes("kcal") || cell.includes("đl kcal") || cell.includes("Định lượng Kcal") || cell.includes("dinh luong kcal") || cell.includes("đl kcal"));
        if (nextKcalIndex >= 0) {
          return {
            menuIndex,
            kcalIndex: nextKcalIndex,
            dataStart: next + 1,
          };
        }
      }
    }
  }

  return null;
}

export function loadMenuItems(): MenuItem[] {
  if (!fs.existsSync(workbookPath)) {
    return [];
  }

  const workbook = readFile(workbookPath);
  const itemMap = new Map<string, MenuItem>();

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const rows = utils.sheet_to_json(sheet, { header: 1, blankrows: false }) as Array<unknown[]>;
    const header = findHeaderRow(rows);
    if (!header) continue;

    const { menuIndex, kcalIndex, dataStart } = header;

    for (let rowIndex = dataStart; rowIndex < rows.length; rowIndex += 1) {
      const row = rows[rowIndex] ?? [];
      if (!Array.isArray(row)) continue;

      const menuCell = row[menuIndex];
      if (menuCell == null) continue;

      const name = normalizeMenuName(String(menuCell));
      if (!name) continue;

      const kcal = parseKcal(row[kcalIndex]);
      const key = name.toLowerCase();

      const existing = itemMap.get(key);
      if (existing) {
        if (existing.kcal == null && kcal != null) {
          itemMap.set(key, { name: existing.name, kcal, source: sheetName });
        }
      } else {
        itemMap.set(key, { name, kcal, source: sheetName });
      }
    }
  }

  return Array.from(itemMap.values()).sort((a, b) => a.name.localeCompare(b.name, "vi"));
}
