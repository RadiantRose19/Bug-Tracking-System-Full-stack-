/**
 * User Roles
 */
export const USER_ROLES = {
  ADMIN: "admin",
  MANAGER: "manager",
  DEVELOPER: "developer",
  TESTER: "tester",
};

export const USER_ROLE_VALUES = Object.values(USER_ROLES);

/**
 * User Status
 */
export const USER_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
};

export const USER_STATUS_VALUES = Object.values(USER_STATUS);

/**
 * Project Status
 */
export const PROJECT_STATUS = {
  ACTIVE: "active",
  COMPLETED: "completed",
  ARCHIVED: "archived",
};

export const PROJECT_STATUS_VALUES = Object.values(PROJECT_STATUS);

/**
 * Issue Priority
 */
export const ISSUE_PRIORITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
};

export const ISSUE_PRIORITY_VALUES = Object.values(ISSUE_PRIORITY);

/**
 * Issue Severity
 */
export const ISSUE_SEVERITY = {
  MINOR: "minor",
  MAJOR: "major",
  CRITICAL: "critical",
};

export const ISSUE_SEVERITY_VALUES = Object.values(ISSUE_SEVERITY);

/**
 * Issue Status
 */
export const ISSUE_STATUS = {
  OPEN: "open",
  IN_PROGRESS: "in-progress",
  TESTING: "testing",
  RESOLVED: "resolved",
  CLOSED: "closed",
};

export const ISSUE_STATUS_VALUES = Object.values(ISSUE_STATUS);

/**
 * Workflow Validation Rules
 */
export const STATUS_TRANSITIONS = {
  [ISSUE_STATUS.OPEN]: [ISSUE_STATUS.IN_PROGRESS, ISSUE_STATUS.CLOSED],
  [ISSUE_STATUS.IN_PROGRESS]: [ISSUE_STATUS.TESTING, ISSUE_STATUS.OPEN],
  [ISSUE_STATUS.TESTING]: [ISSUE_STATUS.RESOLVED, ISSUE_STATUS.IN_PROGRESS],
  [ISSUE_STATUS.RESOLVED]: [],
  [ISSUE_STATUS.CLOSED]: [ISSUE_STATUS.OPEN],
};

/**
 * Default Pagination
 */
export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 100;

/**
 * Response Messages
 */
export const RESPONSE_MESSAGES = {
  SUCCESS: "Operation successful",
  ERROR: "An error occurred",
  NOT_FOUND: "Resource not found",
  UNAUTHORIZED: "Unauthorized access",
  FORBIDDEN: "Access denied",
  VALIDATION_ERROR: "Validation error",
};

/**
 * HTTP Status Codes
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  SERVER_ERROR: 500,
};
