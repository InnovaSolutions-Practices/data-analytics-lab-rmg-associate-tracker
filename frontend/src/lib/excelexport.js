import * as XLSX from "xlsx";
import { fetchAssociates } from "./associatesApi";

/**
 * ============================================================
 * EXCEL HEADERS
 * ============================================================
 */

const EXPORT_HEADERS = [
  "Employee ID",
  "Full Name",
  "Contact Number",
  "Email",
  "Status",
  "Bench Start Date",
  "Experience Years",
  "Skills & Tech Stack",
  "Current Opportunity",
  "Opportunity Stage",
  "Training",
  "Comments",
  "Grade",
  "LWD Date",
  "Allocation Date",
  "Practice ID",
  "Practice",
  "Sub Practice ID",
  "Sub Practice",
  "Updated At",
];

/**
 * ============================================================
 * MAP ASSOCIATE TO EXCEL ROW
 * ============================================================
 */

function mapAssociateToExcelRow(associate) {
  return {
    "Employee ID": associate.empId ?? "",

    "Full Name": associate.name ?? "",

    "Contact Number": associate.phone ?? "",

    Email: associate.email ?? "",

    Status: associate.status ?? "",

    "Bench Start Date":
      associate.benchStartDate ?? "",

    "Experience Years":
      associate.experienceYears ?? "",

    "Skills & Tech Stack":
      Array.isArray(associate.skills)
        ? associate.skills.join(", ")
        : associate.skills ?? "",

    "Current Opportunity":
      associate.opportunity ?? "",

    "Opportunity Stage":
      associate.stage ?? "",

    Training:
      associate.training ?? "",

    Comments:
      associate.comments ?? "",

    Grade:
      associate.grade ?? "",

    "LWD Date":
      associate.lwdDate ?? "",

    "Allocation Date":
      associate.allocationDate ?? "",

    "Practice ID":
      associate.practiceId ?? "",

    Practice:
      associate.practiceName ?? "",

    "Sub Practice ID":
      associate.subPracticeId ?? "",

    "Sub Practice":
      associate.subPracticeName ?? "",

    "Updated At":
      associate.updatedAt
        ? new Date(
            associate.updatedAt
          ).toLocaleString()
        : "",
  };
}

/**
 * ============================================================
 * NORMALIZE FILTER VALUES
 * ============================================================
 *
 * Ensures filters are always arrays.
 *
 * Supported:
 *
 * []
 * ["Cloud"]
 * ["Cloud", "Data and Analytics"]
 *
 * Empty array means ALL.
 * ============================================================
 */

function normalizeFilterArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) =>
      String(item ?? "").trim()
    )
    .filter(Boolean);
}

/**
 * ============================================================
 * FILTER ASSOCIATES
 * ============================================================
 *
 * Multiple values are supported.
 *
 * Example:
 *
 * practices:
 * [
 *   "Data and Analytics",
 *   "Cloud"
 * ]
 *
 * subPractices:
 * [
 *   "Data Modernization",
 *   "DevOps"
 * ]
 *
 * statuses:
 * [
 *   "Available",
 *   "Proposed"
 * ]
 *
 * Rules:
 *
 * Multiple values inside the SAME filter
 *       = OR
 *
 * Different filters
 *       = AND
 *
 * Empty array
 *       = ALL
 *
 * Therefore:
 *
 * Practice A OR Practice B
 *
 * AND
 *
 * Sub Practice X OR Sub Practice Y
 *
 * AND
 *
 * Status Available OR Proposed
 *
 * ============================================================
 */

export function filterAssociates(
  associates = [],
  filters = {}
) {
  const practices =
    normalizeFilterArray(
      filters.practices
    );

  const subPractices =
    normalizeFilterArray(
      filters.subPractices
    );

  const statuses =
    normalizeFilterArray(
      filters.statuses
    );

  return associates.filter(
    (associate) => {
      /**
       * --------------------------------------------------------
       * Practice
       * --------------------------------------------------------
       */

      const practiceMatch =
        practices.length === 0 ||
        practices.includes(
          String(
            associate.practiceName ?? ""
          ).trim()
        );

      /**
       * --------------------------------------------------------
       * Sub Practice
       * --------------------------------------------------------
       */

      const subPracticeMatch =
        subPractices.length === 0 ||
        subPractices.includes(
          String(
            associate.subPracticeName ?? ""
          ).trim()
        );

      /**
       * --------------------------------------------------------
       * Status
       * --------------------------------------------------------
       */

      const statusMatch =
        statuses.length === 0 ||
        statuses.includes(
          String(
            associate.status ?? ""
          ).trim()
        );

      /**
       * --------------------------------------------------------
       * ALL FILTER CATEGORIES MUST MATCH
       * --------------------------------------------------------
       */

      return (
        practiceMatch &&
        subPracticeMatch &&
        statusMatch
      );
    }
  );
}

/**
 * ============================================================
 * CREATE EXCEL WORKSHEET
 * ============================================================
 */

function createAssociatesWorksheet(
  associates
) {
  const rows =
    associates.map(
      mapAssociateToExcelRow
    );

  const worksheet =
    XLSX.utils.json_to_sheet(
      rows,
      {
        header:
          EXPORT_HEADERS,
      }
    );

  /**
   * ----------------------------------------------------------
   * COLUMN WIDTHS
   * ----------------------------------------------------------
   */

  worksheet["!cols"] = [
    { wch: 16 }, // Employee ID
    { wch: 28 }, // Full Name
    { wch: 18 }, // Contact Number
    { wch: 32 }, // Email
    { wch: 18 }, // Status
    { wch: 18 }, // Bench Start Date
    { wch: 18 }, // Experience Years
    { wch: 45 }, // Skills
    { wch: 30 }, // Opportunity
    { wch: 24 }, // Opportunity Stage
    { wch: 30 }, // Training
    { wch: 45 }, // Comments
    { wch: 12 }, // Grade
    { wch: 18 }, // LWD Date
    { wch: 18 }, // Allocation Date
    { wch: 15 }, // Practice ID
    { wch: 25 }, // Practice
    { wch: 18 }, // Sub Practice ID
    { wch: 30 }, // Sub Practice
    { wch: 28 }, // Updated At
  ];

  return worksheet;
}

/**
 * ============================================================
 * CREATE EXPORT FILENAME
 * ============================================================
 */

function createExportFileName() {
  const now = new Date();

  const date =
    now
      .toISOString()
      .slice(0, 10);

  const time =
    now
      .toTimeString()
      .slice(0, 8)
      .replace(/:/g, "-");

  return `RMG_Associates_${date}_${time}.xlsx`;
}

/**
 * ============================================================
 * DOWNLOAD ASSOCIATES EXCEL
 * ============================================================
 *
 * filters:
 *
 * {
 *   practices: [],
 *   subPractices: [],
 *   statuses: []
 * }
 *
 * Empty array = ALL.
 *
 * Example:
 *
 * downloadAssociatesExcel({
 *   practices: [
 *     "Data and Analytics",
 *     "Cloud"
 *   ],
 *
 *   subPractices: [
 *     "Data Modernization",
 *     "DevOps"
 *   ],
 *
 *   statuses: [
 *     "Available",
 *     "Proposed"
 *   ]
 * });
 *
 * ============================================================
 */

export async function downloadAssociatesExcel(
  filters = {}
) {
  /**
   * ----------------------------------------------------------
   * 1. FETCH LATEST ASSOCIATES
   * ----------------------------------------------------------
   */

  const associates =
    await fetchAssociates();

  if (!Array.isArray(associates)) {
    throw new Error(
      "Failed to load associates."
    );
  }

  if (!associates.length) {
    throw new Error(
      "There are no associates to export."
    );
  }

  /**
   * ----------------------------------------------------------
   * 2. APPLY FILTERS
   * ----------------------------------------------------------
   */

  const filteredAssociates =
    filterAssociates(
      associates,
      filters
    );

  /**
   * ----------------------------------------------------------
   * 3. CHECK FILTER RESULT
   * ----------------------------------------------------------
   */

  if (!filteredAssociates.length) {
    throw new Error(
      "No associates match the selected filters."
    );
  }

  /**
   * ----------------------------------------------------------
   * 4. CREATE WORKSHEET
   * ----------------------------------------------------------
   */

  const worksheet =
    createAssociatesWorksheet(
      filteredAssociates
    );

  /**
   * ----------------------------------------------------------
   * 5. CREATE WORKBOOK
   * ----------------------------------------------------------
   */

  const workbook =
    XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Associates"
  );

  /**
   * ----------------------------------------------------------
   * 6. CREATE FILE NAME
   * ----------------------------------------------------------
   */

  const fileName =
    createExportFileName();

  /**
   * ----------------------------------------------------------
   * 7. DOWNLOAD
   * ----------------------------------------------------------
   */

  XLSX.writeFile(
    workbook,
    fileName
  );

  /**
   * ----------------------------------------------------------
   * 8. RETURN EXPORT INFORMATION
   * ----------------------------------------------------------
   */

  return {
    count:
      filteredAssociates.length,

    total:
      associates.length,

    fileName,
  };
}