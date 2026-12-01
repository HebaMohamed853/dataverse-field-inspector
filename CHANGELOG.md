# Changelog

## 1.0.0

First release.

- **Where used:** for one column, finds references in forms, form JavaScript, views (including personal views), workflows, business rules, actions, business process flows, Power Automate flows, plug-in steps, calculated/rollup/formula columns, charts, SSRS reports, column security, duplicate detection, email templates, field mappings, alternate keys, modern commands and solution dependencies.
- **Related tables:** finds references from parent and child tables, such as rollups, lookup formulas, linked views and related-record workflows.
- **Filters:** active components only, include related tables, include personal views, unmanaged only.
- **Safe to delete:** Blocked, Not safe, Review first or Likely safe, with reasons. Lists areas it could not fully check because of permissions.
- **Details and Audit:** column metadata (including choices) and the audit history on the open record.
- **Export:** CSV of all results; XAML download for classic workflows.
- **Permissions:** areas your role can't read are marked incomplete with a clear message instead of failing.
