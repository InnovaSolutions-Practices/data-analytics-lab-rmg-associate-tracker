import * as XLSX from "xlsx";

import { mapAssociateToDb } from "./associateMappers";
import { validateBulkRows } from "./bulkAssociateSchema";

/** Official RMG bench tracker template (RMG Template.xlsx) */
export const RMG_COLUMN_MAP = {
  "Emp ID": "empId",
  Name: "name",
  Grade: "grade",
  Contact: "phone",
  Location: "location",
  "Released Customer": "releasedCustomer",
  "Type/Status": "status",
  "LWD or Rolloff date": "benchStartDate",
  "Skills and Exp": "skills",
  Training: "trainingDetails",
  "Training Duration": "trainingDuration",
  "Opportunity/proposed A/c": "opportunity",
  "Comments/Updates": "comments",
};

/** Legacy upload template (backward compatible) */
export const LEGACY_COLUMN_MAP = {
  "Employee ID": "empId",
  "Full Name": "name",
  "Contact Number": "phone",
  Email: "email",
  Status: "status",
  "Bench Start Date": "benchStartDate",
  "Experience (Years)": "experience",
  "Skills & Tech Stack": "skills",
  "Current Opportunity": "opportunity",
  "Opportunity Stage": "stage",
  Training: "trainingDetails",
  Comments: "comments",
};

export const RMG_TEMPLATE_HEADERS = Object.keys(RMG_COLUMN_MAP);
export const LEGACY_TEMPLATE_HEADERS = Object.keys(LEGACY_COLUMN_MAP);
export const TEMPLATE_HEADERS = RMG_TEMPLATE_HEADERS;

const RMG_SAMPLE_ROW = {
  "Emp ID": "107590",
  Name: "Somisetty Sravanthi",
  Grade: "L3B",
  Contact: "9666113239",
  Location: "Chennai",
  "Released Customer": "Fresenius Medical Care",
  "Type/Status": "Available",
  "LWD or Rolloff date": "",
  "Skills and Exp":
    "Good in Informatica and SQL. Ready to learn and appear for interview.",
  Training: "kafka and PLSQL",
  "Training Duration": "22-06-2026 to 05-07-2026",
  "Opportunity/proposed A/c": "Hyundai - Kafka and PLSQL RR:12858",
  "Comments/Updates": "Client interview scheduled",
};

const FIELD_SOURCES = {
  empId: ["Emp ID", "Employee ID"],
  name: ["Name", "Full Name"],
  grade: ["Grade"],
  phone: ["Contact", "Contact Number"],
  email: ["Email"],
  location: ["Location"],
  releasedCustomer: ["Released Customer"],
  status: ["Type/Status", "Status"],
  benchStartDate: ["LWD or Rolloff date", "Bench Start Date"],
  skills: ["Skills and Exp", "Skills & Tech Stack"],
  trainingDetails: ["Training"],
  trainingDuration: ["Training Duration"],
  opportunity: ["Opportunity/proposed A/c", "Current Opportunity"],
  stage: ["Opportunity Stage"],
  experience: ["Experience (Years)"],
  comments: ["Comments/Updates", "Comments"],
};

function normalizeRowKeys(row) {
  const normalized = {};

  for (const [key, value] of Object.entries(row)) {
    normalized[String(key).trim()] = value;
  }

  return normalized;
}

function cleanCellValue(value) {
  const text = String(value ?? "")
    .replace(/\u00a0/g, " ")
    .trim();

  if (!text || text.toUpperCase() === "NA") {
    return "";
  }

  return text;
}

function pickField(row, sources) {
  for (const source of sources) {
    if (row[source] !== undefined && row[source] !== null) {
      const cleaned = cleanCellValue(row[source]);
      if (cleaned !== "") {
        return row[source];
      }
    }
  }

  return "";
}

function normalizePhone(value) {
  const digits = String(value ?? "").replace(/\D/g, "");

  if (digits.length >= 10) {
    return digits.slice(-10);
  }

  return digits;
}

function normalizeEmpId(value) {
  if (value === "" || value === null || value === undefined) {
    return "";
  }

  return String(value).trim();
}

function excelDateToISO(value) {
  if (!value) return "";

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  if (typeof value === "number") {
    const date = XLSX.SSF.parse_date_code(value);
    if (!date) return "";
    const month = String(date.m).padStart(2, "0");
    const day = String(date.d).padStart(2, "0");
    return `${date.y}-${month}-${day}`;
  }

  const text = cleanCellValue(value);

  if (/^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/.test(text)) {
    const parsed = new Date(text);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }

  return text;
}

function extractExperience(skillsText, explicitExperience) {
  if (explicitExperience !== "" && explicitExperience != null) {
    const numeric = Number(explicitExperience);
    if (!Number.isNaN(numeric)) {
      return numeric;
    }
  }

  const match = String(skillsText).match(
    /exp(?:erience)?\s*[-:.]?\s*(\d+(?:\.\d+)?)\s*years?/i
  );

  return match ? Number(match[1]) : "";
}

export function detectTemplateFormat(row) {
  const keys = Object.keys(normalizeRowKeys(row));

  if (keys.includes("Emp ID") || keys.includes("Type/Status")) {
    return "rmg";
  }

  if (keys.includes("Employee ID") || keys.includes("Full Name")) {
    return "legacy";
  }

  return "unknown";
}

function createEmptyMappedRow() {
  return {
    empId: "",
    name: "",
    grade: "",
    phone: "",
    email: "",
    location: "",
    releasedCustomer: "",
    status: "",
    benchStartDate: "",
    experience: "",
    skills: "",
    opportunity: "",
    stage: "",
    trainingDetails: "",
    trainingDuration: "",
    comments: "",
    trainingRequired: false,
  };
}

function mapExcelRowToAssociate(row) {
  const normalizedRow = normalizeRowKeys(row);
  const mapped = createEmptyMappedRow();

  for (const [field, sources] of Object.entries(FIELD_SOURCES)) {
    let value = pickField(normalizedRow, sources);

    if (field === "empId") {
      value = normalizeEmpId(value);
    } else if (field === "phone") {
      value = normalizePhone(value);
    } else if (field === "benchStartDate") {
      value = excelDateToISO(value);
    } else if (field === "experience") {
      value = value === "" ? "" : Number(value);
    } else {
      value = cleanCellValue(value);
    }

    mapped[field] = value;
  }

  mapped.experience = extractExperience(mapped.skills, mapped.experience);

  if (!mapped.status && mapped.empId) {
    mapped.status = "Available";
  }

  return mapped;
}

function isRowEmpty(row) {
  const normalizedRow = normalizeRowKeys(row);
  const hasEmpId = cleanCellValue(pickField(normalizedRow, FIELD_SOURCES.empId));
  const hasName = cleanCellValue(pickField(normalizedRow, FIELD_SOURCES.name));

  return !hasEmpId && !hasName;
}

export async function parseAssociateExcel(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
  const sheetName = workbook.SheetNames[0];

  if (!sheetName) {
    throw new Error("The Excel file does not contain any sheets.");
  }

  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

  if (!rows.length) {
    throw new Error("The Excel file does not contain any data rows.");
  }

  const templateFormat = detectTemplateFormat(rows[0]);

  if (templateFormat === "unknown") {
    throw new Error(
      "Unrecognized Excel format. Use the official RMG Template.xlsx column headers."
    );
  }

  const parsedRows = [];

  rows.forEach((row, index) => {
    if (isRowEmpty(row)) return;

    const mapped = mapExcelRowToAssociate(row);

    parsedRows.push({
      rowNumber: index + 2,
      raw: row,
      mapped,
      templateFormat,
      dbPayload: mapAssociateToDb(mapped),
    });
  });

  if (!parsedRows.length) {
    throw new Error("No associate rows were found in the Excel file.");
  }

  return validateBulkRows(parsedRows);
}

export function downloadAssociateTemplate() {
  const worksheet = XLSX.utils.json_to_sheet([RMG_SAMPLE_ROW], {
    header: RMG_TEMPLATE_HEADERS,
  });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Updates sheet");
  XLSX.writeFile(workbook, "RMG Template.xlsx");
}
