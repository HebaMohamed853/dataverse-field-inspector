# Checking the tool's answers yourself

Every number this extension shows comes from a request you can repeat. This
explains how, and — just as important — which parts **cannot** be checked with
SQL, so you do not spend an afternoon on a query that was never going to work.

---

## 1. The reliable way: the Web API requests

After a scan, open **Web API requests** at the bottom of the *All* tab. It lists
every request the run made, in order, as a full URL. Open any of them in the
same browser (you are already signed in) and you get the raw JSON the tool read.
If a result looks wrong, this is the fastest way to prove it.

Open the list under **Web API requests** to hand the evidence to someone else.

To check the dependency list specifically:

```
https://<org>.crm.dynamics.com/api/data/v9.2/RetrieveDependentComponents(ObjectId=<MetadataId>,ComponentType=2)
```

The column's `MetadataId` is on the **Details** tab.

---

## 2. What SQL can and cannot do

The Dataverse **TDS (SQL) endpoint** — `<org>.crm.dynamics.com,5558` in SSMS —
is read-only and does not expose everything.

### Cannot be checked in SQL

| Area | Why |
|---|---|
| **Solution dependencies** | `RetrieveDependentComponents` is a function the platform computes on the fly, not a stored table. The `dependency` table is a *virtual* table, and the TDS endpoint does not support virtual tables. There is no SQL equivalent. |
| **Forms** | `systemform` returns `BadRequest` on the TDS endpoint. |
| **Audit history** | Tables of type `audit` are not supported. |
| **Plug-in code** | `pluginassembly.content` is a binary column, and binary columns are not supported. |
| **Plug-in step → table filter** | `sdkmessagefilter` also returns `BadRequest`, so you cannot filter steps by their table in SQL (see the partial query below). |

### Usually works

Replace `new_mycolumn` and `new_mytable` with your own column and table. If a query
returns `BadRequest`, that table is not exposed on the endpoint — it is not your
query.

**Views that reference the column**

```sql
SELECT name, savedqueryid, querytype, isdefault
FROM   savedquery
WHERE  returnedtypecode = 'new_mytable'
  AND (fetchxml  LIKE '%new_mycolumn%'
    OR layoutxml LIKE '%new_mycolumn%')
ORDER BY name;
```

**Processes, business rules and cloud flows**

```sql
SELECT name, category, statecode, workflowid
FROM   workflow
WHERE  primaryentity = 'new_mytable'
  AND  type = 1
  AND (xaml LIKE '%new_mycolumn%' OR clientdata LIKE '%new_mycolumn%')
ORDER BY category, name;
```

**Plug-in steps whose filtering attributes include the column**

Partial: the table a step belongs to lives in `sdkmessagefilter`, which the
endpoint rejects, so this returns steps across all tables and you filter the
rest by eye.

```sql
SELECT name, stage, mode, rank, statecode, filteringattributes
FROM   sdkmessageprocessingstep
WHERE  ',' + REPLACE(filteringattributes, ' ', '') + ','
       LIKE '%,new_mycolumn,%';
```

The `',' + … + ','` wrapper is what stops `new_mycolumn` matching inside
`new_mycolumnextra` — a plain `LIKE '%new_mycolumn%'` would report steps that
have nothing to do with your column.

**Column security profiles**

```sql
SELECT fp.canread, fp.cancreate, fp.canupdate, p.name AS profile
FROM   fieldpermission fp
JOIN   fieldsecurityprofile p ON p.fieldsecurityprofileid = fp.fieldsecurityprofileid
WHERE  fp.entityname = 'new_mytable' AND fp.attributelogicalname = 'new_mycolumn';
```

**Duplicate detection rules**

```sql
SELECT r.name, r.statecode, c.baseattributename, c.matchingattributename
FROM   duplicaterulecondition c
JOIN   duplicaterule r ON r.duplicateruleid = c.regardingobjectid
WHERE  c.baseattributename = 'new_mycolumn'
   OR  c.matchingattributename = 'new_mycolumn';
```

---

## 3. Why the counts can differ

A difference is not automatically a bug in either place:

- **SQL `LIKE` has no word boundaries.** `LIKE '%new_mycolumn%'` also matches
  `new_mycolumn2` and `new_mycolumnold`. The extension matches on identifier
  boundaries, so SQL will usually return **more** rows.
- **The extension skips Microsoft's own components** unless you turn that off in
  ⚙; SQL does not.
- **Dependencies are de-duplicated** against the detailed sections, so that
  count is deliberately lower than the raw API returns.
- **Security trimming applies to both**, but not always identically — the TDS
  endpoint and the Web API can expose different rows for the same user.

Sources: [Use SQL to query data](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/dataverse-sql-query).

---

## Areas added in 8.0

Each of these is a Web API request listed under **Web API requests**:

| Area | Request to repeat |
|---|---|
| Field mappings | `attributemaps?$filter=sourceattributename eq 'new_mycolumn' or targetattributename eq 'new_mycolumn'&$expand=entitymapid` |
| Alternate keys | `EntityDefinitions(LogicalName='new_mytable')/Keys` |
| Command bar | `appactions` (filtered in the browser by the table in their context columns) |
| Delete blockers | `RetrieveDependenciesForDelete(ObjectId=<MetadataId>,ComponentType=2)` |
| Data in the column | `new_mytables?fetchXml=<fetch aggregate='true'>…<condition attribute='new_mycolumn' operator='not-null'/>…` |

In SQL 4 CDS or the TDS endpoint, the fill rate is:

```sql
SELECT COUNT(*) AS total, COUNT(new_mycolumn) AS filled FROM new_mytable;
```
