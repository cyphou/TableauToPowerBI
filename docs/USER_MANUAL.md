# User Manual — Tableau to Power BI Migration

[🏠 Overview](../README.md) · [📚 Documentation](README.md) · [🌐 Local browser](LOCAL_WEB_UI.md) · [✅ Review checklist](MIGRATION_CHECKLIST.md)

This manual explains how to run a Tableau to Power BI migration with this repository, what files are produced, and how common Tableau concepts map to Power BI. It is written for migration operators, BI developers, and reviewers who need to understand the generated output without reading the source code.

## 1. What This Tool Does

The migration engine converts Tableau workbooks (`.twb`, `.twbx`) and Tableau Prep flows (`.tfl`, `.tflx`) into Power BI artifacts.

Default output:

- Power BI Project (`.pbip`)
- PBIR v4.0 report definition
- TMDL semantic model
- Power Query M partitions
- Validation, parity, quality, and handoff reports

Optional output:

- Fabric-native Lakehouse, Dataflow Gen2, Notebook, Direct Lake Semantic Model, Report, and Pipeline scaffold
- Shared semantic model plus thin reports
- Deployment packaging and gateway/credential templates

The pipeline is always:

```text
Tableau source -> extraction JSON -> Power BI/Fabric generation -> validation evidence
```

## 2. Before You Start

Requirements:

- Python 3.12 or later
- No Python package install is required for core migration
- Power BI Desktop Developer Mode for opening `.pbip` projects
- Optional `tableauhyperapi` for proprietary Hyper v2+ extract reading
- Optional Azure/Fabric credentials only for deployment or live validation

Recommended pre-flight command:

```bash
python migrate.py assess workbook.twbx
```

Use assessment before migration when the workbook has many data sources, custom SQL, complex calculations, security filters, or Tableau Server dependencies.

## 3. Common Workflows

### CLI command reference

Run commands from the repository root. On Windows, use
`.\.venv\Scripts\python.exe` in place of `python` to select the project runtime.

| Command | Input and effect |
|---|---|
| `migrate FOLDER` / `batch FOLDER` | Bulk PBIP generation; a folder with one workbook is valid |
| `fabric FOLDER` | Generate local Fabric artifacts; no remote deployment |
| `server URL WORKBOOK` | Download a Server/Cloud workbook into an isolated batch |
| `merge WORKBOOK...` | Build a shared model from multiple workbook files |
| `assess WORKBOOK` | Readiness assessment, no project generation |
| `quality WORKBOOK` | Inspect existing migrated output and its extraction data |
| `parity WORKBOOK` | Source feature scorecard, no project generation |
| `portfolio FOLDER` | Portfolio assessment, no migration |
| `plan SERVER_URL` | Server migration planning; authorized access required |
| `lineage FLOW_OR_FOLDER...` | Prep-flow lineage analysis |
| `qa FOLDER` / `package FOLDER` | Batch generation with the normal quality/evidence outputs; not the legacy specialized suites |
| `deploy FOLDER WORKSPACE_ID` | Legacy Fabric generation alias; batch does not perform remote deployment or pipeline execution |

```powershell
.\.venv\Scripts\python.exe migrate.py --help
.\.venv\Scripts\python.exe migrate.py --advanced-help
```

For deployment, use the separate authorized workflow in the
[deployment guide](DEPLOYMENT_GUIDE.md). Do not interpret successful local
generation as successful deployment or refresh.

### Migrate Workbooks

```bash
python migrate.py batch ./workbooks --output-dir ./output
```

Generation is batch-only. To migrate one workbook, place it in a folder by
itself; the same command handles one or many workbook files.

**Bulk/batch, not simple load:** use the source-folder workflow for project
generation. Selecting/loading a single `.twb`/`.twbx`, or running `assess`,
`quality`, or `parity` on that file, is not a project-generation workflow.
Opening a generated `.pbip` in Desktop does not rerun the migration.

```powershell
.\.venv\Scripts\python.exe migrate.py batch "C:\Migration\Sources" --output-dir "C:\Migration\Output"

# Optional Power BI opening, verified refresh and screenshots, in the same command.
.\.venv\Scripts\python.exe migrate.py batch "C:\Migration\Sources" --output-dir "C:\Migration\Output" --screenshots

# Optional Tableau / Power BI comparison with selected-page captures.
.\.venv\Scripts\python.exe migrate.py batch "C:\Migration\Sources" --output-dir "C:\Migration\Output" --compare-desktop --all-pages
```

Without either desktop option, migration launches no application. The two
options are mutually exclusive and require an interactive Windows session and
the requested applications. See [one-command diagnostics](DEPLOYMENT_GUIDE.md#migration-and-native-diagnostics-in-one-command)
for deadlines, executable overrides and failure states.

### Local browser alternative (source checkout)

The local runner uses Python 3.12+ and the standard library; no web framework
or Streamlit install is required. Run from the repository root:

```powershell
powershell -ExecutionPolicy Bypass -File .\run_web_ui.ps1
# Equivalent direct runner:
python web\local_server.py
```

The launcher prefers `.venv\Scripts\python.exe`, then `python` on PATH.
The default address is `http://127.0.0.1:8765/`; the browser opens automatically.
Use `-NoBrowser` (launcher) or `--no-browser` (Python) to open it manually.
Use `-Port 8766` or `--port 8766` if the default port is occupied.
Keep the terminal running. **Ctrl+C** stops the server and requests cleanup of
its running jobs; closing a browser tab is not shutdown. This loopback-only
runner is not a production, shared-host or multiuser web server.

**Delivery boundary:** the local browser slice is delivered. Reported browser
acceptance on public Superstore verified form-based migration, artifact/log
display and a download link, connected job polling in the French UI, and no
horizontal overflow at a 390px viewport. Both native actions opened explicit
authorization dialogs; cancel sent no job and launched no native app. Native
runtime remains `not_run`; this UI acceptance does not prove Desktop opening,
refresh, value/visual equivalence, Fabric deployment or N5 completion. Detailed
measurements are recorded in the [roadmap](ROADMAP.md#local-browser-slice--bounded-delivery).

1. Supply an existing **local source folder** and a separate **local output
   folder** on this computer. They must not contain one another. Type or paste
   paths; the delivered page uses manual entry. The backend's optional native
   folder-picker endpoint is not exposed by a Browse control in this page.
   This is not a browser upload service: this slice provides no folder/ZIP
   upload, cloud input, or Server task.
2. Use the bulk route for one or many workbooks (`.twb`/`.twbx`). Standalone
   `.tfl`/`.tflx` inputs use the engine's Prep export path (Power Query M,
   source definitions and assessment/lineage), not a standalone PBIP.
3. Configure PBIP or local Fabric output, optional culture and calendar
   start/end years, `report`/`enterprise`/`production` quality policy and
   resume. These forward to the existing batch engine; they do not change
   unsupported Prep dialects or prove refresh/deployment.
4. Inspect job logs and generated artifact reports. A batch with both complete
   and partial conversions and no failed items is shown as **Completed with
   warnings**. The full generated-output ZIP button is reserved for successful
   migrations. Neither a completed job nor a downloadable ZIP proves runtime
   correctness. The ZIP is filtered, not a full source backup; staged data and
   screenshots can still be private. Use a dedicated output folder and review
   its contents before sharing.

Native diagnostics are separate actions and require explicit confirmation:

| Action | Implemented route and side effects |
|---|---|
| Power BI probe | `scripts/probe_projects.py` inspects existing output projects; may launch Power BI Desktop, request refresh/data verification and write HTML/JSON/screenshots under `local_diagnostics/<job_id>/` |
| Tableau/Power BI comparison | `scripts/compare_desktop_reports.py` pairs source/output folders, launches both apps and captures comparison evidence under `desktop_comparisons/`; supports all-pages requests and manual or local screen comparison |

Neither diagnostic runs automatically after migration. They require an
interactive Windows session and installed apps; the local browser preflight
records `not_run` when those prerequisites are unavailable. Missing Windows
PowerShell is reported by the native diagnostic as `tooling_unavailable`;
dependent refresh and capture evidence remains `not_run`.
`POWERBI_DESKTOP_PATH` and
`TABLEAU_DESKTOP_PATH` support executable overrides. Power BI refresh may access
configured network sources; Tableau is not refreshed by the comparison.
Screenshots, manifests, logs and reports may contain confidential data and
must stay outside Git. Local pixel comparison does not prove value equivalence;
process survival, static validation, refresh and visual evidence remain separate.
See [paired Desktop screenshots](DEPLOYMENT_GUIDE.md#paired-tableau--power-bi-desktop-screenshots)
for the diagnostic evidence contract.

The existing `web/app.py` Streamlit workflow is separate from this runner.
For setup and launch options, see the [local browser guide](LOCAL_WEB_UI.md).

### Run Quality Evidence

```bash
python migrate.py quality workbook.twbx
```

The quality report combines assessment, parity, lineage, static openability, and evidence status. Runtime checks remain `not_run` unless an authorized executor is supplied.

Complete PBIP report generation also writes `powerbi_lineage.json` and the adjacent,
self-contained `powerbi_lineage.html`: a static graph of generated Power Query
partitions, model columns/calculations, and report projections. A datasource-only
generation without a report does not produce this graph.

Lineage schema `1.1` also includes omitted physical-join diagnostics. A
`join_diagnostic` node connects to its source tables with `join_participant`
edges whose status is `omitted`; these are provenance links, not model
relationships. Its `predicate_tree` is represented by `join_predicate` nodes
and `predicate_term` edges. `IF` conditions, comparison operators, and field
references remain inspectable, while literal values are reduced to a type such
as `Literal (text)`. `predicate_resolution` distinguishes `fully_resolved`,
`partially_resolved`, and `opaque`. A known equality in a partial predicate is
diagnostic evidence only: the corresponding relationship was not emitted.
Use the source/item path in `generation_diagnostics.json` to locate the Tableau
join for repair; the graph does not rewrite or materialize the source predicate.

For a complete PBIP report bound with `--prep`, with retained binding records
and generated internal graph, the quality report adds a Prep-to-Power BI
comparison. Fabric and partial outputs are outside this comparison's scope.
It carries the flow/output node identity and actual binding method
through to generated tables and their downstream consumers. Manual steps,
unused outputs, and unresolved or ambiguous targets stay visible. A static
correspondence is not proof of Power Query execution, refresh, or equal values.
Standalone Prep exports remain M/source exports, not PBIP projects.

Generated DAX for identified Tableau calculations and supported Power Query M
include source-identity comments by default. Prep queries also list recorded
flow steps and flag manual steps. Unsafe or unavailable labels are omitted,
and comments do not contain source formulas or connection properties. This
restriction applies to the new comments, not existing measure descriptions or
other generated artifacts; inspect source object names before sharing.

### Batch Migrate a Folder

```bash
python migrate.py batch ./workbooks --output-dir ./output
```

Batch mode isolates each workbook. A failure in one workbook does not rewrite another workbook's evidence.

Failed PBIP workbooks keep a `migration_failure.json` diagnostic instead of a
`.pbip` completion marker. Their openability, quality HTML/JSON and evidence ZIP
are synchronized to failure; intermediate `.migration_extract` snapshots are
retained for diagnosis and retry.

For Calendar without source rereads, use
`--calendar-mode fixed --calendar-start 2018 --calendar-end 2035`. Fixed mode
defaults to 2020–2030 if years are omitted. Source-derived expansion remains the
default; fixed coverage must be verified, including future dates. This only
isolates Calendar, not other source queries.

### Generate Fabric Artifacts

```bash
python migrate.py fabric ./workbooks --output-dir ./fabric-output
```

Fabric output is local scaffolding until it is bound to an authorized Fabric workspace.

### Package a Migration Handoff

```bash
python migrate.py package ./workbooks
```

The `package` folder shortcut follows batch migration. Batch mode writes the
unified quality report and evidence ZIP for each successful workbook by default;
it does not run the separate assessment report packager.

## 4. Output Folder Guide

A typical PBIP migration produces:

| Output | Purpose |
|---|---|
| `<Report>.pbip` | Power BI project entry file |
| `<Report>.Report/` | PBIR report pages, visuals, bookmarks, report metadata |
| `<Report>.SemanticModel/` | TMDL tables, measures, relationships, roles, cultures, M partitions |
| `Data/` | Hyper CSV/Parquet exports and unchanged copies of explicitly packaged Excel workbooks; copied Excel sources use absolute paths. Other native sources retain original bindings |
| `openability_report.json` | Static check that the PBIP structure, JSON, TMDL, DAX, and M are valid |
| `migration_failure.json` | Failed PBIP workbook only: original stage/rejection, withheld completion marker and retained extraction snapshot path |
| `migration_metadata.json` | Source, output, and run metadata |
| `lineage_map.json` | Source-to-target lineage evidence |
| `credentials_template.json` | Placeholder credential and gateway handoff information |
| Quality HTML/JSON reports | Human-readable and machine-readable migration evidence |

Do not edit generated files as the long-term fix. If the output is wrong, fix the extractor or generator and rerun the migration.

The unchanged packaged-Excel copy applies to trusted local per-workbook batch
generation, not uploaded jobs or shared-model/add-to-model/remove-from-model
workflows. Fabric keeps its separate staging contract.

## 5. Understanding Validation States

| State | Meaning |
|---|---|
| `PASS` | Static evidence found no blockers |
| `WARN` | Migration completed, but review or environment decisions remain |
| `FAIL` | A blocking issue was found |
| `not_run` | A runtime check requires an authorized environment and was not executed |
| `STATIC_PASS` | Local PBIP/TMDL/PBIR/M/DAX checks passed |
| `DESKTOP_SMOKE_PASS` | Power BI Desktop process launched and survived the smoke window; it does not prove document correctness by itself |
| `OPERATIONAL_100` | Reserved for authorized Desktop, semantic execution, refresh, deployment, and post-deploy evidence |

For the client opening-validation service, read three independent dimensions:
the Desktop status (`OPENED` or `CRASHED`) and the local model data status
(`verified`, `empty`, `unavailable`, or `query_failed`), plus `refresh.status`.
A verified-refresh screenshot requires an opened document, complete table
checks without failures, and `refresh.status=verified`; existing rows alone are
insufficient. Valid empty tables are not themselves refresh errors. Completion
is established by an observed refresh lifecycle or fresh expected M-partition
timestamps, with ready/error-free partitions when observed and a clear owned UI.
Diagnostic screenshots made
with `--skip-data-check` are useful for visual troubleshooting but must not be
reported as proof that the model contains rows. Keep the HTML, JSON, and PNG
evidence outside the source repository when it contains customer information.

Static validation is intentionally conservative. It must not claim Desktop or Fabric success unless those environments actually supplied evidence.

### Resolving a blocked migration

Start with the item's recorded phase and original error, not only the aggregate
success count. A failed workbook may retain diagnostic artifacts but no `.pbip`
entry point; those artifacts are not a completed project.

- **Missing or legacy extract:** restore/package the actual source, or upgrade
  `.tde` using a compatible Tableau Desktop version before regenerating. See the
  [source recovery steps](FAQ.md#what-about-tde-files-legacy-tableau-data-extract).
  Renaming a file extension or substituting sample/empty rows cannot repair it.
- **Unsupported Prep operation:** use its structured diagnostics to identify the
  exact node, payload and schema. Obtain a public or authorized minimal producer
  example with expected results before extending the converter. A recognized
  wrapper or an available M helper does not prove support for its inner dialect.
  See the [Prep scope contract](TABLEAU_PREP_TO_POWERQUERY_REFERENCE.md#parser-scope-and-workbook-binding-contract-reports-8183).
- **Unstable pivot schema:** provide producer-backed fixed output-domain and
  aggregation metadata, or explicitly redesign the source to retain long-form
  data. Do not silently drop categories to force a fixed model.
- **Refresh failure:** preserve the source/query/relationship error for causal
  reproduction. A fixed Calendar range isolates Calendar source reads only;
  it does not repair other queries or prove date coverage.

After repairing the source or converter, rerun the ordinary batch command.
Keep static validation, authorized native refresh, value comparison and visual
review as separate evidence; neither a generated file nor a screenshot closes
all four checks.

### Power Query source errors

Generation and self-healing do not add `try ... otherwise #table(...)` around
`Source`, for any connector (including SQL Server, Oracle and file sources).
Connection, authentication and navigation failures remain refresh errors in
Power BI instead of becoming successful empty loads. Configure credentials,
gateway access and the exact source objects before refreshing. Declared-schema
file sources whose promoted headers cannot be bound uniquely likewise fail with
`HeaderMatch.Error` or `HeaderSchema.Error`, which the native probe reports as
refresh errors (see the FAQ for details).

Existing authored M `try` expressions and targeted value conversions/regex
error handling are preserved. The legacy Python helper
`wrap_source_with_try_otherwise(m_query, empty_table_columns=None)` remains
importable but returns the query unchanged; its column argument is ignored.
This change does not rewrite already generated projects or remove independent
unsupported-connector placeholders. Regenerate a project to remove previously
automatic guards, or review its existing M manually.

### Tableau and Power BI screenshots (optional local diagnostic)

The paired Desktop diagnostic is included in the source tree and must be
requested explicitly. For migration plus diagnostics, use the same entry point:

```powershell
python migrate.py batch "C:\Migration\Sources" --output-dir "C:\Migration\Output" --screenshots
python migrate.py batch "C:\Migration\Sources" --output-dir "C:\Migration\Output" --compare-desktop --all-pages
```

`--screenshots` (also `--desktop-probe`) opens only Power BI. `--compare-desktop`
opens both applications. Generation runs first; only successful/resumed workbook
outputs from that invocation are captured. `--desktop-timeout`, `--refresh-timeout`
and `--page-timeout` accept finite positive seconds (defaults: 90, 300 and 30).
Native options are not supported for Fabric, shared-model or inspection-only
commands; dry-run never launches apps. Requested diagnostic failures return
nonzero without deleting valid generated projects. After a verified refresh
and post-render check, the probe attempts Desktop Save on its owned window;
the recorded invocation does not independently verify persistence. Credential
and license acceptance are not automated.

Windows PowerShell is resolved from its installed system location or `PATH`.
If unavailable, native diagnostics report `tooling_unavailable` promptly rather
than spending the refresh timeout retrying an unreadable UI. Tableau progress
windows are waited for within the opening deadline; credential, trust and
license prompts still require manual attention. Tableau File Recovery also
remains a manual-attention condition; the probe does not open, delete or save
recovered copies.

For a self-contained packaged `.twbx`, a non-destructive diagnostic alternative
is to use a binary-identical local copy in a new folder, one folder per workbook.
Verify the original/copy SHA-256 hashes, preserve any required companion files
and relative paths, then pass the copy folder to the ordinary batch command.
Keep the original recovery files and settings untouched. This is source-file
isolation, not a recovery-dialog bypass: any prompt shown by the copied workbook
still remains a failure requiring manual attention. Do not assume a plain `.twb`
or a workbook with external dependencies is self-contained.

For existing batch output without regeneration, the standalone script remains
available. Prerequisites: an interactive Windows session and installed requested
applications. Run from the repository root:

```powershell
$py = ".\.venv\Scripts\python.exe"
$src = "C:\Migration\Sources"
$out = "C:\Migration\Output"

# Initial full-window captures, for manual review.
& $py scripts\compare_desktop_reports.py $src $out

# Attempt individual views/pages; selection must be verified through UI Automation.
& $py scripts\compare_desktop_reports.py $src $out --all-pages --page-timeout 30

# Optional decoded PNG pixel differences; not a semantic or fidelity verdict.
& $py scripts\compare_desktop_reports.py $src $out --all-pages --screen-comparison local
```

Both arguments are folders, even for a single workbook. Missing or ambiguous
source/project pairs and inaccessible tabs remain explicit failures. Initial
captures do not establish page identity; `--all-pages` does not guarantee that
every view can be selected or captured.

Transient blank/failed page captures can be retried within the single
`--page-timeout` budget. The default remains 30 seconds; a higher ceiling is not
proof that a page finished rendering, and failed attempts remain recorded.
When Tableau tabs have no accessible names, a document-scoped Window-menu
fallback requires an exact sheet name and a fresh, uniquely checked active-page state.
The menu is closed before capture; unnamed list entries are never selected.
Accessibility observations and verified menu closure share the page budget;
invoking a collapse is not itself proof that the popup has disappeared.
PRE/POST checks reuse only capture-local document/menu-bar/top-item identities,
requalifying ownership, ancestry, the fresh Window popup and checked page each
time. Missing or changed identities fail closed, without rediscovering unrelated
menus. Failed PRE observations remain in the manifest even when no image attempt
was reached; successful initial-selection evidence is retained separately.
Menu navigation also retains the first non-ready native document guard decision,
including ownership, enabled state and bounded owned-dialog identifiers, classes
and titles. This evidence does not itself establish progress: unknown or protected
dialogs and unclassified disabled documents remain failures.
After one sheet invocation, fully qualified owned progress may be waited for
within that same page deadline. The observed English `Processing Request` dialog
initially qualifies without a ProgressBar only with that exact title, an exact
`Computing View Layout` caption, valid elapsed timer, cancel-only controls and
complete stable ownership. Once approved, only that same dialog may continue
from a fresh complete known layout body despite a mutable native/UIA window
caption. HWND/PID/owner/class/runtime identity and visibility are rechecked;
unknown, protected or incomplete content still stops the diagnostic.
An observed disappearance or identity-qualified hidden state ends the retained
dialog lifetime; reappearance returns `tableau_progress_dialog_reappeared`.
The sheet is never reinvoked and the dialog is never dismissed. After progress
ends, the document must be enabled and visible with unchanged document/menu
identities; fresh checked-page verification still precedes capture. Persistent
progress returns `tableau_document_progress_timeout`, not a successful screenshot.

Mixed workbooks retain standalone worksheet pages alongside dashboard pages;
worksheets embedded in a dashboard are not duplicated as standalone pages.
Navigation actions and story bookmarks targeting standalone sheets use their
generated page identities. This preserves page correspondence without asserting
rendering or data parity.

Tableau is not refreshed. Power BI requests refresh and data verification,
which may contact configured data sources. The pixel-comparison step itself
uses no AI service or network and does not prove data correctness or parity.
The diagnostic closes only application processes it launched.

On completion, each run prints the paths to its manifest and `comparison.html`. For batch
outputs they share `desktop_comparisons\<run_id>` with the captured PNGs,
outside the individual generated projects. Direct-project diagnostics use a
sibling `<project>.desktop_comparisons\<run_id>` location. Old per-project
captures are retained, not migrated.
The checkpoint path is printed before Desktop launches. The manifest is saved
before capture and after each finished workbook. When batch `--jsonl-log` is
enabled, Desktop progress is recorded after the migration's `batch_end` event.
If the run stops, `in_progress` or `interrupted` means incomplete, and its totals
cover only recorded workbooks. Ctrl+C attempts to preserve the current partial
result and HTML after cleanup; forced termination may leave only the last JSON
checkpoint. The deployment guide explains how to render it without opening
Desktop or treating unfinished captures as verified.
Keep screenshots, source data and manifests outside Git when
they contain personal, customer or confidential information.
See [paired Desktop screenshots](DEPLOYMENT_GUIDE.md#paired-tableau--power-bi-desktop-screenshots)
for executable overrides, capture scope and failure states.

## 6. Tableau to Power BI Correspondence Table

This table summarizes the practical migration target for common Tableau objects. For exhaustive visual and formula mappings, see [MAPPING_REFERENCE.md](MAPPING_REFERENCE.md), [TABLEAU_TO_DAX_REFERENCE.md](TABLEAU_TO_DAX_REFERENCE.md), and [TABLEAU_TO_POWERQUERY_REFERENCE.md](TABLEAU_TO_POWERQUERY_REFERENCE.md).

| Tableau concept | Power BI target | Migration behavior | Review notes |
|---|---|---|---|
| Workbook | PBIP project | Generates report and semantic model folders | Open the `.pbip` in Power BI Desktop Developer Mode |
| Dashboard | PBIR report page | Dashboard objects become page visuals, text, images, slicers, or controls | Check page size and layout after generation |
| Worksheet | PBIR visual container | Mark type and shelves map to a Power BI visual type | Some Tableau sheets are intentionally tables, cards, or treemaps based on shelf structure |
| Story | Bookmark set | Story points become Power BI bookmarks | Review navigation order and bookmark state |
| Datasource | Power Query M partition or Fabric source | Non-Hyper PBIP Import generates connection/schema/M without row export; explicitly packaged Excel is copied unchanged into `Data/` and bound by absolute path. Power BI loads rows at refresh. Fabric has separate file staging and refuses Hyper detected as active or unresolved | Configure credentials/file access; update absolute copied-Excel paths when moving output and keep source-bearing output out of repositories |
| Tableau extract `.hyper` | PBIP CSV/Parquet staging plus M `Csv.Document` / `Parquet.Document` | Retained PBIP Hyper data are exported to `Data/` and referenced by Import partitions; PBIP auto uses Parquet strictly above 10 MiB, CSV otherwise. Fabric rejects Hyper detected as active or unresolved rather than emitting an unbound bundle | Native Parquet requires optional `tableauhyperapi`; row caps and header samples are limited-data evidence |
| Table | TMDL table | Columns, partitions, and relationships are generated | Review relationship direction and cardinality |
| Column | TMDL column | Data type, hidden state, data category, sort metadata, and descriptions are preserved where possible | Special characters are quoted in M and TMDL |
| Measure / calculated field | DAX measure or calculated column | Classification depends on aggregation, row context, and references | Validate complex calculations and table calculations |
| Tableau parameter | What-If table, field parameter, or selected-value measure | Range/list values become parameter tables; labels become Name columns | Use slicers to drive parameter selection |
| Filter shelf | Visual/page/report filter or slicer | Scope is inferred from source location and dashboard controls | Top-N remains intentionally absent unless a verified PBIR target exists |
| Context filter | Report-level or shared filter semantics | Represented as a normal filter with documented scope | Confirm order-sensitive Tableau behavior manually if critical |
| Data source filter | Report/data-scope filter | Generated as target filter evidence where expressible | Verify it remains a data-scope restriction, not only UI filtering |
| Filter/highlight action | Native cross-filter/cross-highlight behavior | PBIR visuals keep cross-filtering enabled (`drillFilterOtherVisuals`) | No extra button is created for native interactions |
| URL action with static URL | Action button with WebUrl | Static links become Power BI action buttons | Dynamic row links are better represented as WebUrl columns |
| URL action pointing to a field | TMDL column with `dataCategory: WebUrl` | Direct field targets become row-level Web URL columns | Complex interpolated URLs remain suppressed rather than emitted as wrong static links |
| Navigation action | Page navigation button or bookmark target | Static navigation can become an action button | Verify target page names after generation |
| Set | Boolean calculated column | Membership becomes a true/false field | Cross-table sets may use DAX fallback |
| Group | M or DAX calculated column | Explicit members map to labels; unmatched values use the declared default, or `Other` when no default is declared; explicit text, empty-string, and null defaults are retained | Verify membership and defaults; hidden inferred clusters are not reconstructed |
| Bin | Calculated bin column | Uses numeric bucketing such as `FLOOR` | Confirm boundary behavior around negatives and nulls |
| Hierarchy | TMDL hierarchy | Levels are written into the semantic model | Validate drill order in Power BI |
| Sort order | Sort-by-column or visual sort state | Sort metadata is written where a target visual/model field exists | Unplaced worksheets do not become visuals |
| Alias for measure name | Named DAX measure | Tableau aggregate aliases become explicit measures | Original references are not renamed |
| Alias for values | Display calculated column | Value labels become `<field> (Display)` columns | Original source column remains for filtering and joins |
| Row-level security / user filter | TMDL role | Tableau user filters become Power BI RLS expressions and role files | Assign Azure AD users/groups in the target service |
| Custom SQL | Power Query `Value.NativeQuery` | Query text is preserved where possible | Review folding, gateway, and credential requirements |
| Published datasource | Shared source binding or handoff note | Source identity is preserved for deployment binding | Requires service-side decision |
| Data blending | Relationship or merge strategy | Real blends become model relationships; parameter pseudo-blends are ignored | Verify cardinality and direction |
| Reference line | Axis-specific PBIR reference-line metadata | A uniquely resolved constant X-axis line uses `xAxisReferenceLine`; supported Y-axis lines use separate Y-axis metadata | Unresolved or ambiguous lines are omitted with a note; dynamic X-axis lines are unsupported. Verify rendering in Desktop |
| Trend line | Power BI analytics pane approximation | Regression type is mapped where possible | Statistical behavior can differ |
| Custom geocoding | Data category or map resource | Geographic roles and shape resources are passed through where possible | Manual review often required |
| Linguistic schema | Culture TMDL / Q&A metadata | Synonyms and entity metadata become semantic model culture metadata | Review for Copilot and Q&A relevance |
| Tableau Prep flow | Power Query M, source definitions, lineage report | Standalone flows export Power Query and lineage rather than PBIP | Use `python migrate.py lineage ./prep_flows` for cross-flow analysis |

## 7. Recommended Review Checklist

After migration:

1. Open the `.pbip` in Power BI Desktop Developer Mode.
2. Confirm data source credentials and gateways.
3. Check model relationships and cardinality.
4. Review DAX measures flagged by quality or parity reports.
5. Compare core dashboards against Tableau screenshots or known totals.
6. Test slicers, parameters, bookmarks, and navigation.
7. Review RLS roles before publishing.
8. Read the quality report and resolve blockers before deployment.
9. For opening evidence, run `scripts/probe_projects.py` and inspect `DESKTOP_OPENING_VALIDATION.html`.
10. Keep runtime checks marked `not_run` until an authorized environment supplies evidence.

## 8. Troubleshooting

| Symptom | First place to check | Typical cause |
|---|---|---|
| PBIP will not open | `openability_report.json` | Invalid JSON, TMDL, DAX, M, or broken model/report reference |
| Data is missing | Native source bindings and refresh configuration; `Data/` for Hyper; datasource assessment | Native Import loads only at Power BI refresh; missing credentials/file access, unsupported source, or limited Hyper export |
| Visual is a table instead of a chart | Quality report and worksheet shelves | Tableau mark/shelf structure may only support a table/card/treemap target |
| Filter missing | Interface coverage and parity evidence | Tableau filter may be all-selected, virtual, or unsupported Top-N |
| URL action missing | Parity report | Dynamic placeholder URL was suppressed to avoid a wrong static button |
| Calculation returns blank or TODO | DAX validation and migration report | Unsupported Tableau function or ambiguous table calculation |
| Runtime evidence says `not_run` | Quality report runtime section | No authorized Desktop/Fabric/semantic executor was supplied |

## 9. Operating Rules

- Do not put secrets in commands, logs, chat, screenshots, or documentation.
- Treat generated artifacts as output, not source-of-truth code.
- Use the unified quality report and per-workbook evidence ZIPs from batch
  output when handing work to another person.
- Do not claim production readiness from static validation alone.
- Keep approximations visible; do not hide them by changing thresholds.
