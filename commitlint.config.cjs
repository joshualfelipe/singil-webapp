module.exports = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-enum": [
      2,
      "always",
      [
        "auth", "groups", "expenses", "settlements", "members", "activity",
        "api-client", "ui", "e2e", "ci", "deps", "docs",
      ],
    ],
    "subject-case": [2, "always", "lower-case"],
    "header-max-length": [2, "always", 72],
  },
};
