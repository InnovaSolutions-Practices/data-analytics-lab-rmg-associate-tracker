import * as XLSX from "xlsx";

import {
  isRifStatus,
  mapAssociateToDb,
  getTodayISO,
} from "./associateMappers";

import { validateBulkRows } from "./bulkAssociateSchema";

import { supabase } from "./supabase";

/**
 * ============================================================
 * OFFICIAL RMG EXCEL TEMPLATE
 * ============================================================
 *
 * Practice and Sub Practice are included in the Excel import.
 *
 * Excel:
 * Practice      -> practiceName
 * Sub Practice  -> subPracticeName
 *
 * The application resolves:
 *
 * practiceName     -> practiceId
 * subPracticeName  -> subPracticeId
 *
 * before creating the database payload.
 *
 * Training / Opportunity / Stage are intentionally excluded
 * from Excel import.
 */

export const RMG_COLUMN_MAP = {
  "Emp ID": "empId",
  Name: "name",
  Grade: "grade",

  Practice: "practiceName",
  "Sub Practice": "subPracticeName",

  Contact: "phone",
  Location: "location",
  "Released Customer": "releasedCustomer",
  "Type/Status": "status",
  "Bench Start Date": "benchStartDate",
  "LWD or Rolloff date": "lwdDate",
  "Skills and Exp": "skills",
  "Comments/Updates": "comments",
};

/**
 * ============================================================
 * LEGACY TEMPLATE
 * ============================================================
 */

export const LEGACY_COLUMN_MAP = {
  "Employee ID": "empId",
  "Full Name": "name",
  Grade: "grade",

  Practice: "practiceName",
  "Sub Practice": "subPracticeName",

  "Contact Number": "phone",
  Email: "email",
  Status: "status",
  "Bench Start Date": "benchStartDate",
  "LWD or Rolloff date": "lwdDate",
  "Skills & Tech Stack": "skills",
  Comments: "comments",
};

export const RMG_TEMPLATE_HEADERS =
  Object.keys(RMG_COLUMN_MAP);

export const LEGACY_TEMPLATE_HEADERS =
  Object.keys(LEGACY_COLUMN_MAP);

export const TEMPLATE_HEADERS =
  RMG_TEMPLATE_HEADERS;

/**
 * ============================================================
 * SAMPLE ROW
 * ============================================================
 */

const RMG_SAMPLE_ROW = {
  "Emp ID": "107590",
  Name: "Somisetty Sravanthi",
  Grade: "L3B",

  Practice: "Data and Analytics",
  "Sub Practice": "Data Modernization",

  Contact: "9666113239",
  Location: "Chennai",
  "Released Customer": "Fresenius Medical Care",
  "Type/Status": "Available",
  "Bench Start Date": "2026-06-01",
  "LWD or Rolloff date": "",

  "Skills and Exp":
    "Good in Informatica and SQL. Ready to learn and appear for interview.",

  "Comments/Updates":
    "Client interview scheduled",
};

/**
 * ============================================================
 * EXCEL FIELD SOURCES
 * ============================================================
 */

const FIELD_SOURCES = {
  empId: ["Emp ID", "Employee ID"],

  name: ["Name", "Full Name"],

  grade: ["Grade"],

  practiceName: ["Practice"],

  subPracticeName: [
    "Sub Practice",
    "Subpractice",
    "Sub Practice Name",
  ],

  phone: ["Contact", "Contact Number"],

  email: ["Email"],

  location: ["Location"],

  releasedCustomer: ["Released Customer"],

  status: ["Type/Status", "Status"],

  benchStartDate: ["Bench Start Date"],

  lwdDate: ["LWD or Rolloff date"],

  skills: [
    "Skills and Exp",
    "Skills & Tech Stack",
  ],

  comments: [
    "Comments/Updates",
    "Comments",
  ],
};

/**
 * ============================================================
 * NORMALIZE EXCEL KEYS
 * ============================================================
 */

function normalizeRowKeys(row) {
  const normalized = {};

  for (const [key, value] of Object.entries(row)) {
    normalized[String(key).trim()] = value;
  }

  return normalized;
}

/**
 * ============================================================
 * CLEAN CELL VALUE
 * ============================================================
 */

function cleanCellValue(value) {
  const text = String(value ?? "")
    .replace(/\u00a0/g, " ")
    .trim();

  if (!text || text.toUpperCase() === "NA") {
    return "";
  }

  return text;
}

/**
 * ============================================================
 * NORMALIZE LOOKUP NAME
 * ============================================================
 *
 * Used for Practice / Sub Practice matching.
 *
 * Example:
 *
 * " Data & AI "
 * "data & ai"
 *
 * both become:
 *
 * "data & ai"
 */

function normalizeLookupName(value) {
  return cleanCellValue(value)
    .replace(/\s+/g, " ")
    .toLowerCase();
}

/**
 * ============================================================
 * PICK FIELD
 * ============================================================
 */

function pickField(row, sources) {
  for (const source of sources) {
    if (
      row[source] !== undefined &&
      row[source] !== null
    ) {
      const cleaned = cleanCellValue(
        row[source]
      );

      if (cleaned !== "") {
        return row[source];
      }
    }
  }

  return "";
}

/**
 * ============================================================
 * NORMALIZE PHONE
 * ============================================================
 */

function normalizePhone(value) {
  const digits = String(value ?? "").replace(
    /\D/g,
    ""
  );

  if (digits.length >= 10) {
    return digits.slice(-10);
  }

  return digits;
}

/**
 * ============================================================
 * NORMALIZE EMPLOYEE ID
 * ============================================================
 */

function normalizeEmpId(value) {
  if (
    value === "" ||
    value === null ||
    value === undefined
  ) {
    return "";
  }

  return String(value).trim();
}

/**
 * ============================================================
 * EXCEL DATE -> YYYY-MM-DD
 * ============================================================
 */

function excelDateToISO(value) {
  if (!value) {
    return "";
  }

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  if (typeof value === "number") {
    const date =
      XLSX.SSF.parse_date_code(value);

    if (!date) {
      return "";
    }

    const month = String(date.m).padStart(
      2,
      "0"
    );

    const day = String(date.d).padStart(
      2,
      "0"
    );

    return `${date.y}-${month}-${day}`;
  }

  const text = cleanCellValue(value);

  /**
   * Examples:
   * 01/06/2026
   * 01-06-2026
   */

  if (
    /^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}$/.test(
      text
    )
  ) {
    const parsed = new Date(text);

    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }

  /**
   * Example:
   * 19-Jun-26
   */

  if (
    /^\d{1,2}-[A-Za-z]{3}-\d{2,4}$/.test(
      text
    )
  ) {
    const parsed = new Date(text);

    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }

  return text;
}

/**
 * ============================================================
 * DETECT TEMPLATE
 * ============================================================
 */

export function detectTemplateFormat(row) {
  const keys = Object.keys(
    normalizeRowKeys(row)
  );

  if (
    keys.includes("Emp ID") ||
    keys.includes("Type/Status")
  ) {
    return "rmg";
  }

  if (
    keys.includes("Employee ID") ||
    keys.includes("Full Name")
  ) {
    return "legacy";
  }

  return "unknown";
}

/**
 * ============================================================
 * EMPTY MAPPED ROW
 * ============================================================
 */

function createEmptyMappedRow() {
  return {
    empId: "",
    name: "",
    grade: "",

    practiceId: "",
    practiceName: "",

    subPracticeId: "",
    subPracticeName: "",

    phone: "",
    email: "",
    location: "",
    releasedCustomer: "",

    status: "",

    benchStartDate: "",
    lwdDate: "",
    allocationDate: "",

    skills: "",

    opportunity: "",
    stage: "",
    trainingDetails: "",

    comments: "",

    trainingRequired: false,
  };
}

/**
 * ============================================================
 * LOAD PRACTICE / SUB PRACTICE LOOKUPS
 * ============================================================
 *
 * Fetch these only once for the complete Excel upload.
 *
 * This avoids making a Supabase request for every row.
 */

async function loadPracticeLookups() {
  /**
   * ----------------------------------------------------------
   * Load Practices
   * ----------------------------------------------------------
   */

  const {
    data: practices,
    error: practiceError,
  } = await supabase
    .from("practices")
    .select("id, name");

  if (practiceError) {
    throw new Error(
      `Failed to load practices: ${practiceError.message}`
    );
  }

  /**
   * ----------------------------------------------------------
   * Load Sub Practices
   * ----------------------------------------------------------
   */

  const {
    data: subPractices,
    error: subPracticeError,
  } = await supabase
    .from("sub_practices")
    .select(
      "id, name, practice_id"
    );

  if (subPracticeError) {
    throw new Error(
      `Failed to load sub practices: ${subPracticeError.message}`
    );
  }

  /**
   * ----------------------------------------------------------
   * Practice lookup
   *
   * "Data & AI" -> practice object
   * ----------------------------------------------------------
   */

  const practiceMap = new Map();

  for (const practice of practices ?? []) {
    const key = normalizeLookupName(
      practice.name
    );

    if (!key) {
      continue;
    }

    practiceMap.set(key, practice);
  }

  /**
   * ----------------------------------------------------------
   * Sub Practice lookup
   *
   * Key:
   *
   * practiceId + subPracticeName
   *
   * This prevents the same sub-practice name under
   * different practices from being incorrectly matched.
   * ----------------------------------------------------------
   */

  const subPracticeMap = new Map();

  for (
    const subPractice of subPractices ?? []
  ) {
    const subPracticeKey =
      normalizeLookupName(
        subPractice.name
      );

    if (!subPracticeKey) {
      continue;
    }

    const key =
      `${subPractice.practice_id}:${subPracticeKey}`;

    subPracticeMap.set(
      key,
      subPractice
    );
  }

  return {
    practiceMap,
    subPracticeMap,
  };
}

/**
 * ============================================================
 * RESOLVE PRACTICE / SUB PRACTICE IDS
 * ============================================================
 */

function resolvePracticeIds(
  practiceName,
  subPracticeName,
  practiceMap,
  subPracticeMap
) {
  const cleanPractice =
    cleanCellValue(practiceName);

  const cleanSubPractice =
    cleanCellValue(subPracticeName);

  /**
   * ----------------------------------------------------------
   * Practice is required for Excel import.
   * ----------------------------------------------------------
   */

  if (!cleanPractice) {
    throw new Error(
      "Practice is required in the Excel file."
    );
  }

  const practice =
    practiceMap.get(
      normalizeLookupName(
        cleanPractice
      )
    );

  if (!practice) {
    throw new Error(
      `Practice "${cleanPractice}" was not found in the database.`
    );
  }

  /**
   * ----------------------------------------------------------
   * Sub Practice
   * ----------------------------------------------------------
   */

  if (!cleanSubPractice) {
    throw new Error(
      `Sub Practice is required for Practice "${cleanPractice}".`
    );
  }

  const subPracticeKey =
    `${practice.id}:${normalizeLookupName(
      cleanSubPractice
    )}`;

  const subPractice =
    subPracticeMap.get(
      subPracticeKey
    );

  if (!subPractice) {
    throw new Error(
      `Sub Practice "${cleanSubPractice}" was not found under Practice "${cleanPractice}".`
    );
  }

  return {
    practiceId: String(
      practice.id
    ),

    subPracticeId: String(
      subPractice.id
    ),
  };
}

/**
 * ============================================================
 * MAP EXCEL ROW
 * ============================================================
 */

function mapExcelRowToAssociate(
  row,
  practiceMap,
  subPracticeMap
) {
  const normalizedRow =
    normalizeRowKeys(row);

  const mapped =
    createEmptyMappedRow();

  for (const [
    field,
    sources,
  ] of Object.entries(
    FIELD_SOURCES
  )) {
    let value = pickField(
      normalizedRow,
      sources
    );

    if (field === "empId") {
      value = normalizeEmpId(value);
    } else if (field === "phone") {
      value = normalizePhone(value);
    } else if (
      field === "benchStartDate" ||
      field === "lwdDate"
    ) {
      value = excelDateToISO(value);
    } else {
      value = cleanCellValue(value);
    }

    /**
     * Important:
     *
     * Every field is explicitly assigned.
     * No undefined values reach Zod.
     */

    mapped[field] = value;
  }

  /**
   * ----------------------------------------------------------
   * Resolve Practice IDs
   * ----------------------------------------------------------
   */

  const {
    practiceId,
    subPracticeId,
  } = resolvePracticeIds(
    mapped.practiceName,
    mapped.subPracticeName,
    practiceMap,
    subPracticeMap
  );

  mapped.practiceId =
    practiceId;

  mapped.subPracticeId =
    subPracticeId;

  /**
   * ----------------------------------------------------------
   * Default status
   * ----------------------------------------------------------
   */

  if (
    !mapped.status &&
    mapped.empId
  ) {
    mapped.status =
      "Available";
  }

  /**
   * ----------------------------------------------------------
   * LWD rule
   * ----------------------------------------------------------
   */

  if (
    !isRifStatus(
      mapped.status
    )
  ) {
    mapped.lwdDate = "";
  }

  /**
   * ----------------------------------------------------------
   * Proposed -> Allocation Date
   * ----------------------------------------------------------
   */

  if (
    mapped.status ===
    "Proposed"
  ) {
    mapped.allocationDate =
      getTodayISO();
  }

  /**
   * Training / Opportunity / Stage
   * intentionally remain app-side.
   */

  return mapped;
}

/**
 * ============================================================
 * EMPTY ROW CHECK
 * ============================================================
 */

function isRowEmpty(row) {
  const normalizedRow =
    normalizeRowKeys(row);

  const hasEmpId =
    cleanCellValue(
      pickField(
        normalizedRow,
        FIELD_SOURCES.empId
      )
    );

  const hasName =
    cleanCellValue(
      pickField(
        normalizedRow,
        FIELD_SOURCES.name
      )
    );

  return (
    !hasEmpId &&
    !hasName
  );
}

/**
 * ============================================================
 * PARSE EXCEL
 * ============================================================
 */

export async function parseAssociateExcel(
  file
) {
  const buffer =
    await file.arrayBuffer();

  const workbook =
    XLSX.read(buffer, {
      type: "array",
      cellDates: true,
    });

  const sheetName =
    workbook.SheetNames[0];

  if (!sheetName) {
    throw new Error(
      "The Excel file does not contain any sheets."
    );
  }

  const sheet =
    workbook.Sheets[
      sheetName
    ];

  const rows =
    XLSX.utils.sheet_to_json(
      sheet,
      {
        defval: "",
      }
    );

  if (!rows.length) {
    throw new Error(
      "The Excel file does not contain any data rows."
    );
  }

  /**
   * ==========================================================
   * DETECT TEMPLATE
   * ==========================================================
   */

  const templateFormat =
    detectTemplateFormat(
      rows[0]
    );

  if (
    templateFormat ===
    "unknown"
  ) {
    throw new Error(
      "Unrecognized Excel format. Use the official RMG Template.xlsx column headers."
    );
  }

  /**
   * ==========================================================
   * LOAD LOOKUPS ONCE
   * ==========================================================
   */

  const {
    practiceMap,
    subPracticeMap,
  } =
    await loadPracticeLookups();

  const parsedRows = [];

  /**
   * ==========================================================
   * PROCESS ROWS
   * ==========================================================
   */

  for (
    const [
      index,
      row,
    ] of rows.entries()
  ) {
    if (
      isRowEmpty(row)
    ) {
      continue;
    }

    try {
      const mapped =
        mapExcelRowToAssociate(
          row,
          practiceMap,
          subPracticeMap
        );

      /**
       * IMPORTANT:
       *
       * We create dbPayload AFTER:
       *
       * practiceName -> practiceId
       * subPracticeName -> subPracticeId
       *
       * has already happened.
       */

      const dbPayload =
        mapAssociateToDb(
          mapped
        );

      parsedRows.push({
        rowNumber:
          index + 2,

        raw: row,

        mapped,

        templateFormat,

        dbPayload,
      });
    } catch (error) {
      /**
       * Practice/Sub Practice lookup errors become
       * row-level errors instead of stopping the upload.
       */

      const normalizedRow =
        normalizeRowKeys(row);

      parsedRows.push({
        rowNumber:
          index + 2,

        raw: row,

        mapped:
          createEmptyMappedRow(),

        templateFormat,

        mappingError:
          error?.message ||
          "Failed to resolve Practice / Sub Practice.",
      });
    }
  }

  if (!parsedRows.length) {
    throw new Error(
      "No associate rows were found in the Excel file."
    );
  }

  /**
   * ==========================================================
   * SPLIT VALIDATION / MAPPING ERRORS
   * ==========================================================
   */

  const rowsWithMappingErrors =
    parsedRows.filter(
      (row) =>
        row.mappingError
    );

  const rowsWithoutMappingErrors =
    parsedRows.filter(
      (row) =>
        !row.mappingError
    );

  /**
   * ==========================================================
   * ZOD VALIDATION
   * ==========================================================
   */

  const validationResult =
    validateBulkRows(
      rowsWithoutMappingErrors
    );

  /**
   * ==========================================================
   * ADD PRACTICE / SUB PRACTICE ERRORS
   * ==========================================================
   */

  for (
    const row of
      rowsWithMappingErrors
  ) {
    const normalizedRow =
      normalizeRowKeys(
        row.raw
      );

    validationResult.errors.push({
      rowNumber:
        row.rowNumber,

      empId:
        cleanCellValue(
          pickField(
            normalizedRow,
            FIELD_SOURCES.empId
          )
        ) || "—",

      name:
        cleanCellValue(
          pickField(
            normalizedRow,
            FIELD_SOURCES.name
          )
        ) || "—",

      messages: [
        row.mappingError,
      ],
    });
  }

  /**
   * ==========================================================
   * KEEP EXCEL ROW ORDER
   * ==========================================================
   */

  validationResult.errors.sort(
    (a, b) =>
      a.rowNumber -
      b.rowNumber
  );

  return validationResult;
}

/**
 * ============================================================
 * DOWNLOAD OFFICIAL TEMPLATE
 * ============================================================
 */

export function downloadAssociateTemplate() {
  const worksheet =
    XLSX.utils.json_to_sheet(
      [RMG_SAMPLE_ROW],
      {
        header:
          RMG_TEMPLATE_HEADERS,
      }
    );

  const workbook =
    XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Updates sheet"
  );

  XLSX.writeFile(
    workbook,
    "RMG Template.xlsx"
  );
}