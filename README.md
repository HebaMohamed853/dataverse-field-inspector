# Dataverse Field Inspector

A Chrome extension that shows where a Microsoft Dataverse (Dynamics 365) column is used before you change or delete it.

**Install:** [Dataverse Field Inspector on the Chrome Web Store](https://chromewebstore.google.com/detail/dataverse-field-inspector/aibgojjnbidofgmlmpmhhaaoaaghlbmi)

## Features

- Scans forms, JavaScript, views, charts, workflows, business rules, actions, Power Automate flows, plug-in steps, calculated and rollup columns, reports, email templates, field mappings, alternate keys, commands and solution dependencies.
- Separates confirmed references from possible matches and dependencies reported only by Dataverse.
- Analyzes references across related tables.
- Filters by component state (Active only / All states).
- Shows column details and the audit history of the open record.
- Exports results to CSV.
- Gives a **Safe to delete** assessment.

## How to use

1. Open a model-driven app in Dynamics 365.
2. Open the side panel with the extension icon or **Alt+Shift+F**.
3. Pick a table and a column, then click **Analyze column**.

Results depend on your security role. Areas you can't read are marked as incomplete.

## Privacy

The extension runs in your browser and only talks to the Dataverse environment you have open. See [PRIVACY.md](PRIVACY.md).

## Support

Report issues in this repository's [Issues](https://github.com/HebaMohamed853/dataverse-field-inspector/issues) tab, or email heba.mohamed@linkdev.com.

---

Not affiliated with or endorsed by Microsoft. Dynamics 365, Power Platform and Dataverse are trademarks of Microsoft Corporation.
