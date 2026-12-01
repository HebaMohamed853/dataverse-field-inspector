# Dataverse Field Inspector

A Manifest V3 Chrome / Edge extension for Dynamics 365 and Dataverse model-driven
apps. Pick a column, press **Analyze**, and get every place the column is used,
how much data it holds, and whether it is safe to delete.

It runs as a **popup** and as a **side panel**. It works with any
environment, region and organisation, and nothing in it is specific to one
tenant. Everything runs in your browser with your own Dataverse session.
No data leaves the browser.

---

## What it finds

| Area | What you get |
|---|---|
| **Forms** | The form, tab and section, whether the control is hidden or read-only, its OnChange handlers (library and function), and handlers that receive the column as a parameter |
| **JavaScript** | Matching lines in the JavaScript libraries registered on this table's forms (and only those) |
| **Views** | Each view with its tags in one row: **Default**, the view type (**Public**, **Personal**, Advanced Find, Associated, Quick Find, Lookup…) and how it uses the column beyond showing it — **Sorted by**, **Filtered on**, **Join key**, **Via related table**. Hover a tag for its meaning |
| **Processes & flows** | Grouped into subsections with counts — Workflows (WF), Power Automate flows (PA), Business rules (BR), Actions, Business process flows (BPF), and any other type. Each row: status (**Activated**, **Draft**, **Inactive**), solution(s), and how it relates to the column (*sets*, *reads*, *triggers on change*, *form logic*). **Reported by Dataverse** marks a process that only Dataverse's dependency list names |
| **Plug-in steps** | Steps whose filtering attributes or pre/post images include the column. Update steps **without** filtering attributes are also listed, because they fire on any column change. They don't count as uses |
| **Calculated, rollup & formula** | Calculated, rollup and Power Fx formula columns on this table, rollups on parent tables and calculated columns on child tables that use the column |
| **Charts** | Whether the column is plotted, grouped or aggregated, or used as a sort |
| **Reports** | SSRS reports whose FetchXML datasets show, filter or sort on the column, directly or through a link-entity |
| **Column security** | Profiles that grant read / create / update |
| **Duplicate detection** | Rules that use the column as the base or matching column |
| **Email templates** | Templates of any category whose dynamic fields name this table's column (`table/column` slugs, e.g. a User template filled from a custom table) *(off by default)* |
| **Field mappings** | Relationship column mappings where the column is the source or target |
| **Alternate keys** | Keys built on the column. A key column cannot be deleted |
| **Command bar** | Modern commands (`appaction`) on this table that name the column. The scripts they call are searched under JavaScript |
| **Solution dependencies** | `RetrieveDependentComponents` with names resolved. Components already listed above are left out |
| **Audit** | Every audited change to the column on the open record, with the reason when there are none |

Every result shows the solution and publisher it came from. Every area reports
what it checked, for example *"Checked 23 forms on this table, none reference
this column"*. An area that fails is reported at the top, and the totals are
marked incomplete.

### Safe to delete?

A verdict — **Blocked**, **Not safe**, **Review first** or **Likely safe** — with
a few one-line reasons: what blocks the delete (system / primary / managed
column, alternate key, Dataverse's own blocker count), what uses the column, how
many rows hold a value, and anything that could not be checked.

## Confidence

The same column name often exists on several tables (`statuscode`, `new_name`,
`new_status` …). A text match is not counted as a use unless it can be tied to
the table you picked:

- In FetchXML, the column has to sit under the `entity` / `link-entity` of this
  table.
- In XAML, the nearest `EntityName` has to be this table.
- A cloud flow has to act on this table or read its trigger.
- A related table's form names its own columns, so it is only read for the
  scripts it loads.

Text that names the column and also mentions the table, but can't be tied to it
for certain, is shown as **Possible match**.

## Out of scope

Dialogs (deprecated), Power Pages and canvas apps are not scanned and have no
area of their own, and they are left out of the Solution dependencies list.
Power Pages component types have a different number in every environment, so
they are recognised by table name (`powerpage*`, `adx_*`, `mspp_*`) through
`solutioncomponentdefinitions`, never by number. Any other environment-specific
component type is named from that table instead of showing as "Component type …".

## What it cannot find

- **Compiled plug-in code.** Step filters and images are covered, but code that
  reads the column without either can't be detected.
- **Power Fx command formulas, Power BI and external integrations.** Their
  definitions are not readable through the Web API.
- **Classic ribbon (RibbonDiffXml)** and JavaScript that is not registered on the table's forms.
- **Column names built at runtime**, such as `getAttribute("new_" + suffix)`.
- **Flows that are not in a solution.** They live in Power Automate, not
  Dataverse.
- **Anything your security role cannot read.**

## Install

**From the Chrome Web Store:** [Chrome Web Store link]

**From source:**

1. Download or clone this repository.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and select the repository folder (the one with `manifest.json`).
4. Open a Dynamics 365 model-driven app tab and click the icon (`Alt+Shift+F`).
   The ⇥ button moves it into the side panel, which follows the tab you are on.

## Using it

- The table is detected from the page. If a field on the form has focus, that
  column is selected too. **◎ Focused field** does the same later.
- ⚙ chooses which areas are scanned and how:
  - **Active components only**
  - **Include related tables**
  - **Include personal views**
  - **Unmanaged only** (a display filter, applied instantly)
  - **Use cache**
- **Stop** cancels the requests already in flight.
- Results are grouped by area, each with its count, and can be searched.
- Export: **CSV** — one row per result (opens in Excel). Classic workflows get one
  row per reference with its location, usage type (Read, Write, Condition,
  Assignment), a short explanation read from the XAML, and the XAML file name.
- **XAML** next to each classic workflow downloads that workflow's own definition
  as a `.xaml` file (name plus the first 8 characters of its id). The file is
  saved in the encoding its XML declaration names (UTF-16 with a BOM for the usual
  designer XAML, otherwise UTF-8), so it opens in any XML editor with Arabic and
  other Unicode text intact. The file name keeps only the ASCII part of the
  workflow name, because browsers drop non-ASCII download names.
- The side panel keeps your results across tabs. A finished scan is restored for
  six hours. Reloading the Dynamics tab or moving between records is handled:
  the page client is re-installed automatically and the open record is re-read
  before each scan.
- `/` focuses the column search. `Ctrl`/`Cmd` + `Enter` runs the scan.

## Checking the results

Every request a scan makes is listed under **Web API requests** at the bottom of
the *All* tab. Open one in the same browser to read the raw
JSON. [VERIFYING.md](VERIFYING.md) has the SQL to reproduce each area, and lists
the areas that cannot be checked in SQL.

## Privileges you need

- **Read** on `systemform`, `webresource`, `savedquery`, `workflow`,
  `savedqueryvisualization`, `sdkmessageprocessingstep(image)`,
  `fieldpermission`, `duplicaterule`, `attributemap`, `appaction` and
  `report`, plus metadata read.
- **Read** on the table itself, for the data count.
- For Audit: *View Audit History* and *View Audit Summary*, with auditing turned
  on at the organisation, table and column level.

An area you can't read is reported as failed, and the verdict says so.

## Privacy

The extension runs in your browser and only talks to the Dataverse environment you have open. See [PRIVACY.md](PRIVACY.md).

## Support

Report issues in this repository's Issues tab.

## License

Copyright © 2026 Muhammad Alieldeen. All rights reserved.

The source code is published for reference only. No permission is granted to copy, modify or distribute it without written permission. See [LICENSE](LICENSE).

---

Not affiliated with or endorsed by Microsoft. Dynamics 365, Power Platform and Dataverse are trademarks of Microsoft Corporation.
