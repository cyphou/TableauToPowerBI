# Changelog

[🏠 Overview](README.md) · [📚 Documentation](docs/README.md) · [📈 Roadmap](docs/ROADMAP.md) · [🤝 Contributing](CONTRIBUTING.md)

## Unreleased

- Close an unattended local folder picker after two minutes and distinguish an
  open picker from a running migration in the browser UI.
- In the local browser UI, show complete and partial batch conversions with no
  failed items as completed with warnings. The engine exit code, individual
  quality grades, and full ZIP eligibility are unchanged.
- Avoid a false missing-Report error when validating a `.pbip` manifest that
  declares only a SemanticModel artifact.
- Convert Prep `DATEPART` for literal year, month, day, hour, minute and second
  units on simple field references; other units and locale-sensitive `DATENAME`
  remain unsupported.
- Allow up to three attempts to publish Tableau datasource extracts atomically
  on Windows access-denied or sharing errors. If extraction still fails,
  show the extraction error before missing-project symptoms in openability
  diagnostics, including when rechecking the failed output.
- Adopt the requested best-effort formula policy for recoverable uncertainty:
  exact DAX remains preferred; otherwise emit a plausible approximation with
  a visible DAX warning and TMDL `MigrationNote` instead of silently blanking a
  measure. `RUNNING_*` now emits a visible-row aggregate approximation explicitly
  marked as non-cumulative; FIXED accepts inferred shelves, same-table numeric
  row-calculated values, and direct same-datasource consumers, with majority/SUM
  tie-breaking warnings. Static tests do not establish native value parity.
- Preserve plausible output for FIXED ratios, DATEDIFF week and SPLIT separator
  collisions, with explicit warnings; undefined ratio denominators and true null
  inputs still retain their native blank behavior.
- Add the embedded project logo and a clearer visual hierarchy to newly
  generated PBIR Migration Summary pages, including thin and partial reports.
  Missing logo files do not block project generation; native Desktop rendering
  remains separately unverified.
- Clarify that an opted-in Desktop diagnostic attempts Save only after a
  verified refresh and post-render check; invocation does not prove persistence.
- Diagnose Tableau scalar `DATEADD` calls with unsupported date parts instead of
  silently treating them as month offsets; supported parts retain their
  existing `EDATE` or scalar-arithmetic lowering.
- Preserve the `DATEPARSE` format contract: lower year-only and year-first ISO
  formats, and diagnose ambiguous, unsupported or missing formats instead of
  relying on the model locale through `DATEVALUE`.
- Reorder `DATEDIFF` only for supported literal intervals; diagnose unknown,
  dynamic and incomplete calls. `WEEK` uses a warned 7-day approximation with
  week-start and extra-argument semantics unverified.
- Diagnose invalid Tableau `DATE`/`DATETIME` cast arities instead of emitting
  malformed DAX; preserve the valid three-argument DAX `DATE` constructor.
- Preserve quoted strings and identifiers during simple Tableau function-name
  mappings; keep nulls through optimized `REGEXP_MATCH` wildcard patterns; and
  correct generated `LTRIM`/`RTRIM` expressions to preserve the opposite edge
  and repeated internal ordinary spaces. Focused tests cover emitted DAX shape,
  not Power BI runtime parity.
- Replace malformed spatial, analytics-extension, and collection DAX prefixes
  with balanced diagnostic `TODO`/`BLANK()` fallbacks. Script visuals remain a
  separate conditional PBIR-generation path; spatial formula fallbacks do not
  create visuals or imply runtime/value parity.
- Diagnose `USERATTRIBUTE`, `USERATTRIBUTEINCLUDES`, and `ISUSERNAME` calls
  instead of emitting unsupported Tableau function names or guessing an Entra
  identity/RLS mapping.
- Diagnose `FIRST()`/`LAST()` table calculations when no resolved ordering and
  partition column is available, instead of emitting a rank expression against
  a fabricated sort-column reference.
- Diagnose `RUNNING_SUM/AVG/COUNT/MAX/MIN` when the active converter lacks a
  proven mark row set, order/tie semantics, filter scope and totals; unambiguous
  worksheet order metadata is now transported but is not treated as sufficient
  evidence for a running result.
- Diagnose `SIZE()` when verified mark grain and partition context are absent;
  retain the explicitly lossy constant `INDEX()` compatibility fallback rather
  than presenting it as a rank or row-number conversion.
- Fail closed for active `WINDOW_PERCENTILE` calls and bounded
  `WINDOW_CORR`/`WINDOW_COVAR`/`WINDOW_COVARP` calls when mark grain or frame
  semantics are unverified. Keep the unbounded covariance approximations and
  document that the standalone percentile helper is not used by the main path.
- Distinguish bounded scalar binary MIN/MAX from unary aggregates when local
  physical numeric bindings are proven; preserve nulls and consuming column
  aggregations. Scope numeric constants and their transitive aliases by source
  identity so homonymous calculations cannot inline another datasource's value.
  Preserve diagnostics for conflicting or unproved ownership; static regression
  coverage does not establish native refresh or value parity.
- Enforce the REST upload API's per-IP batch limit before reading upload bodies,
  use a monotonic clock for its sliding window, and advertise HTTP 429 in
  OpenAPI. Keep this process-local limit separate from Tableau Server throttling.
- Preserve the declared string type in both PBIR range-filter bounds, including
  numeric- and date-looking text, instead of emitting incompatible numeric/date
  literals. Keep numeric/date ranges and the filters themselves unchanged.
- Disambiguate cross-role projection query references before building general
  and data-point formatting selectors. Preserve each projection expression and
  native alias; continue rejecting genuinely ambiguous selector references.
- Align conversion references, sample descriptions and architecture documentation
  with bounded FIXED shelf approximations and datasource-scoped calculation
  conflict handling; distinguish manual examples from generator guarantees.
- Preserve conflicting calculation declarations within each datasource and emit
  diagnostic TODO/BLANK placeholders for affected calculations and their
  transitive exact-raw-reference consumers, without discarding unrelated valid
  calculations or resolving conflicts through constant/FIXED optimizations.
- Preserve calculation IDs independently across datasources and scope
  multireference dependency validation to proven datasource consumer identities;
  ambiguous bindings remain diagnostic.
- Preserve explicit parent datasource identity for worksheet-only calculations,
  preventing valid aggregates from becoming unresolved-source diagnostic BLANKs.
- Preserve editable FIXED DAX with an annotated iterator when explicit,
  consistent SUM/AVG/MIN/MAX shelf evidence and single-table physical keys are
  resolved. Retain all FIXED keys and disclose unverified source filters and
  totals. Keep the exact proof path unchanged; missing/ambiguous evidence and
  inferred visual SUM defaults retain diagnostic BLANK. Resolve bounded
  same-datasource one-hop FIXED references without substituting foreign keys.
- Extend static Power Query validation to multiline shared M expressions in
  `expressions.tmdl`; keep inline parameter declarations out of query parsing.
- Preserve the previous `datasources.json` when extraction export serialization
  fails: save other exports first and atomically publish the datasource snapshot,
  including incremental salvage checkpoints. Close the bounded N3 static
  resilience gate with checkpoint-failure, resume, salvage and mixed-batch tests;
  do not infer native Desktop or runtime validation.
- Restore VS Code extension assessment and DAX preview using the current
  extractor and converter, reject stale assessments after failure, and label
  context-free DAX previews for review. Migrate a selected workbook through a
  single-entry batch configuration with isolated run outputs; distinguish a
  diagnostic partial PBIP from successful generation.
- Retain the generated model and report as a diagnostic PBIP when source
  checks pass and all static blockers are unsupported DAX placeholders. Preserve
  `FAIL`, nonzero batch status and resume retry; never infer calculation results
  or treat the project as validated.
- Confine Prep lineage query exports to their output folder, preserve colliding
  source and query names, and distinguish same-named flows in lineage reports.
  Restore Prep lineage in bulk assessment. Isolate malformed batch-config path
  and boolean options, and associate consolidated dashboards with each actual
  project output; dashboard write failures remain advisory.
- Preserve distinct same-named batch-config results and output destinations,
  keep pipeline failure in partial-project revalidation, and run source and
  Hyper checks before retaining a data-bound repair PBIP. Recover recognized
  ambiguous visual bindings as data-free diagnostic PBIPs without guessing.
  Correct partial counts, summary KPIs and generation messages; retain nonzero
  exit and `FAIL` quality. Refresh golden references for the summary page.
- Document partial-artifact triage, recovery inventory statuses and strict-mode
  usage in the FAQ and architecture guide; distinguish retained source metadata
  from convertible fragments, and reconcile the roadmap's delivered recovery
  status without claiming native runtime validation.
- Fix confined relative-CSV workbook uploads failing during spatial
  postprocessing because an unused default DataFolder points outside the job
  boundary; spatial-source confinement remains enforced.
- Make partial recovery the default for supported fresh ordinary PBIP workbook
  folder batches and batch-config; retain `--salvage-partial` as an explicit
  compatibility alias, also configurable as flat `salvage_partial` or nested
  `migration.salvage_partial`. `--strict-generation` disables salvage and stops
  recoverable extraction refusals as well as unsupported semantic generation.
  CLI strict overrides a salvage config default; explicit CLI strict plus
  salvage is an error. Retain incremental extraction diagnostics after
  supported object refusals and independent DAX/M/source-model fragments after
  semantic guard failures; security blockers remain fatal. Archive prior
  project/extraction/current quality/evidence outputs in `.migration_previous`
  rather than reusing stale files. Incomplete recovery is diagnostic-only,
  unvalidated and `FAIL` and returns nonzero. Supported extraction and semantic
  refusals can retain a diagnostic repair PBIP; incomplete extraction repairs
  use page outlines and an empty model without source bindings or RLS. If repair
  fails, its reason and available fragments remain in the diagnostics. Desktop, skip-extraction,
  Fabric, shared-model, standalone Prep and inspection routes keep their legacy
  defaults; explicitly incompatible salvage errors. No Desktop, native refresh
  or runtime validation is claimed.
- Preserve native chart types when Tableau aggregation is explicitly disabled:
  numeric axis columns remain unaggregated in value roles, while unsupported
  role combinations still fall back to an annotated table. Treat omitted TMDL
  relationship properties as their active/many-to-one defaults when validating
  discrete Year bindings to a derived Calendar.
- Preserve the physical-to-date-grain lineage of generated Calendar keys for
  report axis binding, so discrete Year and supported month pills resolve from
  the original Tableau date field. Unbound date-part shelves remain omitted
  with a MigrationNote in the emitted visual.
- Validate packaged Hyper join predicates that use logical object aliases by
  translating only through the already-proven native-to-physical object pairs;
  unknown aliases remain fail-closed.
- Derive Calendar bounds from generated Excel source queries when table-name
  matches occur only in M comments; retain fail-closed handling for actual
  semantic-table references. Configured calendar_start/calendar_end values,
  including 2020/2030, are honored when present; omitted bounds retain the
  2020–2030 baseline and widen to include available source dates. Merge only
  adjacent date-part intervals into an exact range; disjoint selections keep
  their OR semantics, and explicit All remains a no-op.
- Add synthetic regressions for four Excel-backed date sources and for
  contiguous, disjoint, All and excluded year filters. This does not certify
  production-workbook refresh or visual parity.
- Bind multi-object packaged Hyper extracts only when the federated source has
  one native collection and the extract has one Hyper collection, with each
  collection's leaves exactly paired to the corresponding object relations.
  Require exact physical identity before collapsing staging aliases; incomplete
  or ambiguous graphs remain unbound. Synthetic two- and three-object coverage
  includes mismatched and missing-collection controls; production-workbook and
  Desktop refresh behavior were not verified in this run.
- Generate composite relationship keys in one row scope and statically
  recognize the generated index column, exact text-encoding enum values, and
  uniqueness guard. Dynamic or unrecognized M shapes remain fail-closed.
- Keep unaggregated Tableau `role=measure` calculations that reference
  multiple physical tables as DAX measures, so referenced fields are evaluated
  in filter context rather than scalar-looked up across a non-unique blend
  key. Preserve quoted column identifiers containing embedded double quotes.
  Single-table row calculations remain calculated columns.
- Bound native Desktop observer subprocess timeouts to their original budgets
  even when floating-point deadline arithmetic rounds upward.
- Send early local-browser POST rejections before a size- and time-limited
  drain of unread request bodies, reducing connection resets on Windows.
  Reject non-ASCII `Content-Length` digits rather than failing to parse them.

- Guard opt-in Import composite equalities with source-bound typed keys and
  refresh-time one-side uniqueness. Route combined groups and their visual/DAX
  references to their proven owners, rejecting missing or ambiguous bindings
  and conflicting names. Record text-concatenated combined values as
  approximations: `report` warns, `enterprise`/`production` block. Native
  refresh and source-value parity remain unverified.
- Preserve combined-field derivation references during extraction and use
  calendar-period starts for supported truncated dates. Reject unsupported
  component derivations instead of silently treating them as raw columns.

- Support the observed Prep `SimpleJoin` envelope only with an explicit output
  projection and operator attestations for comparison, null and duplicate
  behavior. Environment policies are node-scoped rather than flow-scoped;
  applying one logs a warning for each matching flow. The public sample without
  a declared projection remains blocked.

- Accept the observed Prep `RenameColumn.rename` target alias while preserving
  canonical `newColumnName` precedence. Convert only positive-literal
  `SPLIT([string field], "delimiter", n)` expressions, optionally wrapped in
  `TRIM`, to guarded M with Tableau's one-based token selection. Unsupported
  expressions are rejected; null inputs and unavailable tokens raise explicit
  M errors. This does not claim runtime parity, and the public flow still fails
  on its mapped `Discount` union's real/string type mismatch.

- Refresh four existing public-corpus failure signatures for the earlier
  Hyper physical-identity guard and the public Prep flow's unsupported
  `RenameColumn` target alias. The Prep baseline was then advanced to the
  measured `Discount` union type mismatch; the same five limitations remain,
  with no new entry. Blocked artifacts are not claimed as successful
  migrations.

- Map recognized Tableau internal `Number of Records` / `COUNT(*)` fields to
  `COUNTROWS`. Reduce `SUM` of an explicitly constant-one measure to
  `COUNTROWS` only when that identity is proven; arbitrary sums are unchanged.

- Preserve value-group defaults in emitted M: an absent default uses `Other`;
  explicit text, empty-string, and null defaults are retained, including in the
  large-group path. Static extraction and generated-M tests do not establish
  Power Query runtime or value equivalence.

- Preserve DateTime fact timestamps while using separate date-grain keys for
  generated Calendar relationships. Bind discrete Year only through a unique
  active exact date-table relationship and sort it ascending; do not substitute
  raw timestamps for missing/ambiguous bindings or truncated-year fields.
  Desktop behavior is not established by static generation tests.

- Emit uniquely resolved constant X-axis reference lines as
  `xAxisReferenceLine`; omit unresolved or ambiguous bindings with a migration
  note. Dynamic X-axis reference lines remain unsupported; Desktop rendering
  is not claimed.

- Publish the PBIP completion marker atomically only after generation and
  Desktop path checks; invalidate a previous marker before preprocessing and
  leave no marker if the `.gitignore` or manifest publication fails. Restore
  proven same-grain FIXED dimension columns and legacy empty-axis handling
  without accepting ambiguous dependencies or unsupported axis structures.

- Stop Power BI opening, refresh and capture when the launched process is
  observed to have exited. Recheck window ownership before automation and
  capture, and check the foreground window, cursor position and window under
  a physical click immediately before sending it. Preserve dump observations
  without attributing them to a PID. These are process-ownership safeguards, not
  proof of a particular Desktop failure; an in-flight native operation
  cannot be retroactively canceled. Revoke screenshot-data verification after
  an observed exit, ownership change or failed/blank/unreadable capture, and
  make the standalone probe gate honor final process and refresh statuses
  rather than old row counts.

- Atomically checkpoint Desktop diagnostic manifests before capture and after
  each completed workbook. Preserve interrupted attempts as incomplete when
  possible, expose a partial HTML report on Ctrl+C, and distinguish title,
  responsiveness and stability observations without accepting foreign windows
  or changing the launched-process ownership rule. Print the checkpoint path
  before Desktop launches and flush optional batch JSONL progress events after
  their corresponding checkpoints.

- Preserve differing Prep wrapper/action display names without replacing the
  wrapper's graph identity. Collapse an empty, semantics-free container when
  its observed empty parameter envelope and identical `Default` edges prove
  unambiguous routing; unknown operations and ambiguous metadata still block.

- Preserve worksheet filter scope, qualified filter controls and sort bindings,
  Tableau titles, monthly date truncation and supported non-blank `COUNTD`
  measures. Improve selected automatic visual mappings and flag safe
  card-overlap adjustments. Deduplicate identical field projections in the
  table fallback for maps without dropping different aggregations.
  Ambiguous relevant-value lists, unresolved
  aggregations, default slicer interactions and quick-table-calculation scope
  still require review; static tests do not establish native visual parity.

- Separate worksheet model-name presence from unverified PBIR visual coverage
  in the equivalence report. Resolve unambiguous calculation captions, report
  ambiguous identifiers as `not_run`, and keep visual projections and runtime
  values explicitly outside the offline name-check score. Label visual-diff
  and comparison-report matches as heuristic and require review when visual
  coverage is unverified. Source visual inventory entries in the migration
  report are `unverified` and excluded from classification scores; a report
  with only unverified items has no numeric score.

- Reject false semantic-execution passes from empty or budget-truncated query
  suites, nonterminal provider responses, malformed observations and incomplete
  contract evidence. Compare explicit null expectations, distinguish booleans
  from numbers and enforce finite non-negative tolerances without losing numeric
  precision or valid provider provenance. Inert regression checks are an N5
  prerequisite, not Desktop save/reopen or source-value equivalence evidence.

- Make the non-call AST guard explicit in the static PySpark statement
  validator, preserving its existing rejection behavior and accepted syntax.
  This type-checking correction does not establish native Spark execution.

- Distinguish missing native automation tooling from an unreadable UI and
  resolve installed Windows PowerShell when it is absent from `PATH`.
  Keep refresh blocked on unsafe UI without spending the entire refresh budget
  retrying a missing executable. Retain child-process error provenance.

- Wait for recognized owned Tableau opening/query/layout progress, including
  English and French messages, without dismissing credential, trust or license
  dialogs. Use verified native page-tab accessibility or the document-scoped
  Window menu's exact named sheet entry and fresh checked state where
  UI Automation omits Tableau tabs. Menu navigation never selects unnamed
  list items or static commands; unsupported or ambiguous providers fail.
  Observe asynchronous menu closure within the shared page deadline before capture.
  Reuse only capture-local document/menu identities for PRE/POST checks,
  requalifying the fresh Window popup without rediscovering unrelated menus.
  Retain failed PRE observations and their failure phase even before the first
  image attempt, without replacing successful initial-selection evidence.
  Preserve the first non-ready native document guard decision, including enabled
  state and bounded owned-dialog HWND/PID/class/title evidence, before cleanup.
  Wait after a single sheet invocation for fully qualified owned progress within
  the same page deadline, including the observed English layout-caption/timer
  dialog without a ProgressBar. After initial qualification, requalify that
  same dialog's complete known layout body independently of mutable window
  captions; unknown content and changed immutable identity remain terminal.
  Observed disappearance or identity-qualified hiding ends its retained
  lifetime, so a same-handle reappearance cannot reuse approval.
  Recheck document/menu identity and fresh checked page state before capture;
  never reinvoke a sheet or dismiss a dialog.
  Distinguish a document-opening timeout from an observed process exit.
  Re-observe popups that disappear during inspection while retaining raw
  dialog evidence and keeping observed errors or foreign ownership terminal.

- Retry transient blank/failed page captures within one shared page deadline,
  retaining attempt diagnostics and page-identity/ownership checks. Keep the
  30-second default: a larger ceiling alone does not establish render completion.
  Store new comparison screenshots beside their diagnostic manifest outside
  generated PBIP projects; leave legacy captures and report links readable.
  These diagnostics do not establish visual or semantic parity.

- Preserve standalone worksheet pages alongside dashboards in mixed workbooks,
  reusing worksheet visual generation without duplicating embedded sheets or
  overwriting dashboard page identities. Keep normal and shared-report
  generation consistent, including navigation actions and story bookmarks
  targeting those sheets; page correspondence is not a visual-parity verdict.

- Decode the observed Prep `SimpleUnion.namespaceFieldMappings` producer form
  per incoming namespace, applying simultaneous field renames before append.
  Validate physical inputs, mapping coverage, name collisions and compatible
  types; preserve unmapped fields and keep schema/M output consistent.
  Static production-path tests include standalone export and workbook/TMDL
  binding. Other mapping dialects, unproved clean operations and dynamic pivot
  schemas remain blocking; native M/value equivalence is not claimed.

- Normalize known Prep `superNode`/`actionNode` envelopes without discarding
  their operation or ordered actions. Accept column-keyed field dictionaries
  with checked names; expose unsupported payload/filter diagnostics for
  inventory while refusing lossy conversion. Collapse only semantically empty,
  unambiguously routed containers. This does not close the seven unsupported
  clean dialects or data-dependent rows-to-columns pivot.

- Preserve exact physical `sourceColumn` whitespace and quote characters using
  TOM-compatible conditional double quoting. Model readers, Hyper CSV typing
  and projections share the decoding rule. Synthetic CSV/Parquet binding and
  installed offline TOM tests do not certify native refresh.

- Finalize failed PBIP workbook batches with a withheld entry point,
  `migration_failure.json`, original stage/rejection details and synchronized
  openability, quality HTML/JSON and evidence ZIPs. Retain extraction snapshots
  for diagnosis and remove obsolete failure files on successful retry.
  Semantic/source integrity guards remain blocking under every quality policy.
  The public corpus gate distinguishes matching, retracted known-failure
  diagnostics from published projects; a failed entry may not retain a PBIP.
  The previously recorded Prep failure was a `SimpleJoin`/`SuperJoin`
  normalization conflict; the current full-flow failure is the `RenameColumn`
  target alias above. Its missing join projection and incompatible union-input
  types remain independently blocking; the five-entry limitation list has not
  been reduced.

- Add explicit `--calendar-mode fixed` to isolate Calendar from source rereads,
  using supplied bounds or 2020–2030 defaults. Keep source-derived expansion as
  the default; disclose range provenance, source dependencies and unverified
  coverage in TMDL/static diagnostics rather than masking source errors.
  No external/private corpus recovery rate or native refresh is claimed.

- Document source-recovery requirements for legacy `.tde` extracts: Tableau
  Desktop 2024.2 is the last version that can upgrade them; missing extracts
  must be restored/regenerated or rebound to a complete supported source.
  Empty/sample partitions and file-extension changes are not data recovery.
  Keep the seven unproved clean dialects and fixed-domain pivot evidence gaps
  explicit rather than enabling guessed conversions.

- Plan Fabric calculated columns consistently across the Lakehouse definition
  and PySpark transformations notebook. Resolve fields within their datasource,
  order calculated-column dependencies, deduplicate generated names, inline
  usable parameter defaults and constant calculations, and report unsupported,
  unresolved, cyclic or type-incompatible columns with explicit reasons.
  Aggregates and model-only calculations remain in the semantic model.
  Pending columns are counted and listed in additive `pending_calc_columns`,
  `unplaced_calc_columns` and `calc_measures` metadata instead of being declared
  as materialised columns.

- Replace regex-only Tableau-to-PySpark conversion with a typed parser and a
  default-deny AST gate for generated `withColumn` statements. Refused formulas
  become TODO comments or explanatory notebook entries, not executable broken
  expressions; notebook text and generated statements escape control characters.
  Preserve calculated-column DDL separators before formula comments, including
  multiline formulas. Tests cover generated syntax and a documentation-based
  executable PySpark model, not a real Spark/Fabric run or native Desktop refresh.
  Physical ingestion-column naming and duplicate DAX calculated columns in the
  Direct Lake model remain separate limitations; see the [FAQ](docs/FAQ.md#why-are-some-fabric-calculated-columns-not-materialised).

- Add a preventive `DATEDIFF` shape check to the standalone DAX expression
  validator: require exactly three arguments and a supported bare interval
  keyword in the third position. Strings and identifiers are not mistaken for
  function calls. This is static validation, not DAX engine execution.

- Convert date arithmetic in Power Query M by operand type. Calculations such
  as `[Fin]-[Début]`, `([Fin]-[Début])*24`, `[Fin]-[Début]>30`, `[Début]+7`,
  `TODAY()-[Début]` or `[Début]<NOW()` reached M as plain operators, but in M a
  date minus a date is a `duration`, a date plus a number is an error and a
  date cannot be compared with a datetime. The step raised an error or the
  typed column refused the value, so the table failed to load; `DATEDIFF` with
  an hour, minute or second unit also returned a date-truncated number of
  seconds. The converter now receives the declared types of the table's
  columns, physical columns first and then earlier calculated columns, and
  converts by operand type: a difference of two dates is `Duration.Days(...)`;
  a difference involving a datetime is `Duration.TotalDays(...)`, with a date
  operand promoted by `DateTime.From`; a date or datetime plus or minus a
  whole-number literal is `Date.AddDays`; and a date compared with a datetime
  is promoted first. The result composes inside larger expressions, `IF`
  conditions, `YEAR`, `ABS` and `ROUND`. `DATEDIFF` stays in M for day, month,
  quarter and year; hour, minute, second and week move to DAX, because DAX
  counts interval boundaries while an M duration measures elapsed time.
  Whatever the declared types do not prove stays in DAX instead of becoming
  invalid M: a fractional offset on a date, a non-literal offset, `*`, `/` or
  `&` on a date, a date plus a date, and `INT(...)` of a difference. A column
  name is never taken as proof of a date. Evidence is unit tests, including
  an evaluator of the emitted M, and the CLI output of a public sample compared
  before and after; it is not a native Desktop refresh, and the conversion
  assumes that a column's M type equals its declared Tableau type.

- Parenthesise an `IF` or `SWITCH` used as an operand in Power Query M. The
  `else` branch of an unparenthesised `if` extends as far right as it can, so
  `IF([A]>0,1,2)+[B]` returned the `IF` value alone and dropped `[B]`. The
  grouping is now added around an `IF` or `SWITCH` that is an operand of an
  arithmetic, comparison, `&&` or `||` expression, an argument of `SWITCH`,
  `FLOOR` or `ISBLANK`, or the start of `MID`; a bare `IF` or `SWITCH` is not
  wrapped. Value tests evaluate the emitted M; native Desktop refresh is not
  part of this evidence.

- Reconcile whitespace-only promoted-header mismatches in declared-schema
  Excel, CSV, Google Sheets, SharePoint, PDF and Azure Blob queries. Preserve
  exact physical names first; an otherwise missing declared name requires a
  unique unclaimed header whose outer whitespace can be trimmed. Missing,
  ambiguous, blank or duplicate bindings fail explicitly. No global header
  trimming or source-data modification is added. Wildcard/no-schema queries,
  explicit promote-header transformations, database and Hyper paths are
  unchanged. Generated-M checks remain separate from native refresh evidence.

- Classify declared-schema header failures as native refresh errors. The
  Desktop probe's refresh-state check now recognizes the `HeaderMatch.Error` and
  `HeaderSchema.Error` reasons and the three canonical messages raised by the
  header guard, including when Desktop shows only the message and omits the
  reason. A message matches only as the complete UI text, so partial sentences,
  trailing prose and zero-count banners stay clear. Such a failure blocks a
  `data verified` screenshot and is not offset by stale non-empty row counts.
  Previously an unrecognized dialog could end as a refresh timeout. Native
  evidence is limited to public synthetic fixtures; this is not general
  Desktop, refresh or parity certification.

- Add opt-in native diagnostics to the ordinary `migrate.py` batch command:
  `--screenshots` (also `--desktop-probe`) opens Power BI, verifies refresh and
  captures; `--compare-desktop` opens Tableau and Power BI for comparison.
  Optional all-page navigation, bounded timeouts and local PNG metrics reuse
  the existing diagnostics. Default migration opens no apps; current-output
  scoping, owned-process cleanup and explicit partial/failure evidence remain
  separate from static quality and visual/semantic parity. Native refresh can
  also be established by strict expected M-partition timestamp advancement,
  ready/error-free partitions, complete table checks and a clear owned UI.
  Transient startup UI states are retried before taking the pre-refresh
  baseline, within the same refresh deadline; an unsafe UI never triggers
  refresh clicks.
  No automatic save, credential/license acceptance or deployment is added.

- Withhold "ready for visual review" in all-pages desktop comparison reports
  unless the Power BI launch also captured with a verified refresh and complete
  aggregate data checks. Otherwise the page is reported as incomplete even when
  its page screenshots exist. This is a presentation gate, not a parity score.

- Preserve physical scalar types for aliased Hyper CSV columns. Resolve their
  metadata by exact Hyper identity before physical-to-logical renames so dates,
  logical values and numerics retain their source types when names are aliased.
  This is a generation fix, not a claim of successful native refresh.

- Convert DAX `IF` predicates into explicit M true checks so null conditions
  select the existing `else` branch, including for nested `IF`s. This adds no
  exception-catching or type coercion. Separate authorized owned-window UI
  checks confirmed refresh for two formerly failing fixtures: physical
  partition `RefreshedTime` advanced, the UI reported `Clear`, and expected row
  counts matched without errors. The standard probe remained `waiting` after
  missing the UI cycle and did not itself observe those refreshes. This is
  fixture-scoped evidence, not general Desktop, rendered-output or parity
  certification.

- Prefer a complete, explicitly bound original database over its Hyper extract
  in the same datasource. Select before reading/exporting Hyper data; keep
  native tables, columns, relations and worksheet lineage. Do not query the
  database during generation. Incomplete/ambiguous database bindings fail
  explicitly, while file-backed extracts and unresolved published references
  remain on the existing snapshot path. A Hyper shared with a remaining
  consumer still requires full export. Normalize validated physical column
  names before local caption/calculation steps, and resolve scoped PBIP
  projections to the terminal model names without borrowing another source.
  Record database/snapshot source decisions
  without endpoint details; no selected Hyper means `not_applicable`, not
  verified refresh or snapshot parity. Invalidate older migration checkpoints.
  This supersedes the earlier snapshot-first policy below only for eligible
  native databases; retained Hyper still requires complete CSV/Parquet and
  exact Import bindings.

- Restore column ownership from explicit Tableau `<connection><cols><map>`
  entries when an individual field lacks metadata-record ownership. This
  restores the `Orders.Region` category in the regional-sales sample without
  choosing an arbitrary side of a join. Metadata ownership remains authoritative;
  conflicting or malformed fallback maps are warned about and stay unresolved.
  Native metadata history and named-Hyper diagnostic scopes are preserved.
  Complete 195 mapping-derived metadata records in seven synthetic sample
  workbooks, covering all 199 explicit maps. Types come only from existing
  declarations in the same datasource; three undeclared Custom SQL types stay
  absent. Independent A-only and B-only migrations both restore the exact PBIR
  binding. Update only the matching golden snapshot from a one-field table to
  a two-field native bar, with layout unchanged. Hyper Import requirements,
  corpus exceptions and quality thresholds
  are unchanged. Static binding checks are not native Desktop/refresh evidence;
  the legacy equivalence score still reports 57.1% because its field-name
  comparison does not translate calculation IDs to generated measure captions.

- Change the corpus gate so that it accounts for every artefact instead of
  stopping at "migration exited 7". `scripts/check_corpus_gate.py` now reads
  the batch state that `migrate.py --batch` records, names each artefact that
  failed (error category and details) and each blocker with the artefact that
  owns it, and checks the exit code against that state (0 when everything
  migrated, 7 otherwise). A missing corpus directory is a failure. The gate
  refuses to run without the Hyper reader (`tableauhyperapi`) instead of
  judging a degraded corpus, and the `corpus-gate` CI job now installs it;
  without it the `real_world` batch failed 8 workbooks instead of 5. **This
  changes the gate's semantics.** Five artefacts that are known not to migrate
  are recorded, each with its reason, in `examples/corpus_known_limitations.json`:
  `Cache.twbx`, `SampleWB.twbx` and `RESTAPISample.twb` (their extracts are
  legacy `.tde` files, which the Hyper API refuses with "invalid magic value in
  header", so no complete export exists; re-saving them as `.hyper` in Tableau
  Desktop would make them migratable), the empty flow `SampleFlow.tfl`, and
  `tableau_prep_book.tfl` (the gate then rejected Prep `superNode` envelopes).
  That is historical gate evidence; later envelope normalization does not
  establish conversion of every inner dialect or a new corpus success rate.
  The match is exact in both directions: an unlisted failure, another error
  category or details, an unrecorded or vanished blocker, and a listed artefact
  that now migrates or no longer exists all fail the gate, so the list can only
  shrink. No entry excuses a project that will not open or has no openability
  verdict, and the file is rejected when it carries unknown fields or repeated
  keys. The tests run a real two-artefact batch and pin the exit code and the
  file discovery against `migrate.py`; nineteen deliberate-defect controls keep
  them able to fail.

- Make the 14 synthetic flows of `examples/prep_portfolio` parse under the
  strict Prep parser. They were written for the former lenient parser, which
  ignored what it could not prove; since `212a56c` only 3 of the 14 parsed, so
  `migrate.py --batch examples/prep_portfolio` failed on the other 11. All 14
  now parse and the batch exits 0 and writes the cross-flow lineage report. The
  fixtures were corrected, not the parser: joins name their sides and keys,
  pivots use the supported flat `columnsToRows` shape, and actions use the keys
  the parser consumes. Some corrections change what a fixture contains: flow 11
  expressed its `rowsToColumns` pivot (refused by design) with three
  conditional columns and a SUM aggregate; flow 10 lost a `RemoveDuplicates`
  action that no parser path supports, and its node was renamed; flows 06 and
  07 no longer declare `anomaly_score`, because the Python script node that
  would add it is passed through unexecuted; flow 13 uses substring instead of
  prefix replacements; flows 08, 13 and 14 were restructured around the way the
  parser drops the right-hand join key.

- Stop the credential scan from treating ordinary English as an HTTP Basic
  credential. The `basic_auth` rule matched any word after "Basic", so the
  `preceptor-review` job failed on every workbook whose quality report listed
  the label "Basic calculated field" (and would on a calculation named "Basic
  Salary"), and `redact_credentials()` rewrote such text to "Basic
  ***REDACTED***". A word after "Basic" now counts only when it is base64 of a
  printable `user:password` (standard or URL-safe alphabet, padding optional),
  or when it sits on an `Authorization` / `Proxy-Authorization` line, where any
  token is kept as a credential. The scan and the redaction share that
  decision. The report files stay in scope of the scan. A token without a colon
  outside such a line is no longer reported, which is a deliberate narrowing
  for non-conformant tokens. Six deliberate-defect controls keep the new tests
  able to fail.

- Fix thin reports that pointed at fields the semantic model does not contain.
  `ThinReportGenerator` wrote its visuals with a fresh `PowerBIProjectGenerator`
  that never saw the model it was bound to, so reports of a shared model, of a
  single-workbook Fabric project and of `--add-to-model` kept raw Tableau names
  (`Employee_Count`, `Calculation_1`, the datasource table `federated.1`) and
  bound measures as aggregated columns. The openability gate rejected those
  projects, and the gated Desktop openability suite had never passed. The
  generator now takes a `model_context`, the name index of the model that was
  just written (`PowerBIProjectGenerator.apply_model_context()` and
  `export_model_context()`), and the three flows pass it, so thin reports
  resolve fields exactly as the model's own report does. New tests read the
  generated TMDL and visual JSON back and check every projected field against
  the model, and five deliberate-defect controls keep them able to fail. No
  Power BI Desktop load or refresh was exercised.

- Resolve the job directory of the browser UI (`web/app.py`, Streamlit and the
  stdlib fallback server) to its canonical path. Upload confinement compares
  real and lexical paths, so a temporary root reached through an alias (Windows
  8.3 names such as `RUNNER~1`, macOS `/var`) was refused.

- Stage the canonical Hyper CSV when its name is another name of the source
  file. A case-only rename was recognised through `os.path.normcase`, which does
  not fold case on macOS, so copying onto the same file raised `SameFileError`;
  `os.path.samefile` is now consulted as well.

- Make the test suite and the CI matrix honest on Windows and macOS. The
  Windows unit-test step ran under `pwsh`, which reports only the exit code of
  its last command, so pytest failures and the coverage gate were never
  enforced there; it now runs under `bash` on every OS. Temporary roots are
  canonicalised in `tests/conftest.py`, the desktop-probe and path-length tests
  no longer assume a platform, and the skill lint reports a path on another
  drive in full instead of failing in `os.path.relpath`. Duration limits of the
  large-workbook benchmark are skipped while a tracer, profiler or
  `sys.monitoring` tool is active and enforced by the existing performance
  step, which runs without coverage; memory ceilings are enforced everywhere.
  The SLA and CLI elapsed-time tests no longer depend on the 15.6 ms Windows
  clock used before Python 3.13.

- Clear the CI lint findings: flake8, ruff (`E,F,W,I`) and pyright all report
  zero diagnostics with the CI commands. Most of the change is mechanical
  (whitespace, unused imports and variables, placeholder-free f-strings, import
  order) plus type annotations and narrowing guards that keep behavior
  unchanged. `pyrightconfig.json` now targets Python 3.12 on all platforms,
  matching `requires-python` and the CI matrix, and optional third-party
  imports carry a `# type: ignore` marker. Two real defects found on the way are
  fixed. `MigrationSession.load()` stored the boolean returned by
  `TableauExtractor.extract_all()` instead of the extracted workbook data and
  now raises `ExtractionError` when extraction fails. The LLM refinement gate
  imported a validator class that does not exist, so the failed import was
  swallowed and only the parenthesis check ran; it now applies
  `ArtifactValidator.validate_dax_formula`, which also rejects Tableau function
  leaks, unresolved `[Parameters].[X]` references and `//` comments.

- Fix `discover_multi_table_hyper()` against the real `tableauhyperapi`. It read
  a `Nullability.is_nullable` attribute that the SDK enum does not have, so the
  error was logged and swallowed and the function fell back to the SQLite probe,
  which returns no tables for a real Hyper file. It now compares with
  `Nullability.NULLABLE`, and `_read_hyper_api()` takes the schema name from the
  enumerated schema instead of the optional `TableName.schema_name`. The shared
  Hyper API test doubles now expose a faithful `Nullability` enum, and new
  regression tests cover both nullability members, including a real two-schema
  `.hyper` file when the SDK is installed (skipped otherwise). No production
  caller uses this function yet.

- Earlier snapshot-first behavior (eligible DB cases are superseded above):
  name the retained source in the quality report when an enabled extract hides
  another connection: the Hyper Import section gains a bilingual **Source
  decision** table (datasource, retained packaged Hyper snapshot, unused
  original connector type) and a `source_decisions` evidence field. Only the
  datasource label and connector type are reported, never server, database,
  user or other connection details, and the table changes neither the gate nor
  the PASS/WARN status. When the Hyper gate has already failed and the workbook
  disables the extract of a datasource while a `.hyper` is still packaged, add
  one `Hint:` diagnostic that names up to three datasources and the two ways out
  (re-enable the extract, or remove the extract and its `.hyper`); it is never
  added to a passing result and no live source is substituted. Document the
  behavior under "Active extract behind a live connection". Verified with
  synthetic fixtures only; no live connection, Desktop load, refresh or value
  parity was exercised.

- Require complete retained Hyper snapshot exports for PBIP and exact CSV/Parquet file
  bindings to Import partitions. Reject row caps (including environment caps),
  sample-only readers, unknown/inconsistent counts and unresolved required
  bindings instead of accepting a partial model. Keep the uncompressed 10 MiB
  format threshold, native-source no-row-export behavior and separate Fabric
  DirectLake contract. Preserve explicit main/named Hyper sources and
  multi-table extract aliases through physical source identities; record those
  identities in TMDL for final read-only binding checks.
  Rebuild column/type/routing maps from active physical declarations rather
  than inactive native metadata. Keep logical groups and table/object
  pseudo-fields out of physical source columns; do not duplicate categorical
  memberships as numeric bins. Follow declared M renames, derived columns,
  literal lookup joins and recognized scalar date/time constructors when
  proving final schema coverage, while rejecting unknown dependencies.
  Route native Parquet writing through private authorized ASCII staging and
  publish via Python at the actual destination, including accented paths.
  Keep failed exports and cleanup errors visible. These export/static checks
  do not certify native refresh, saved model data or rendered parity.

- Security: stop the Hyper import check from resolving project-controlled
  paths. The identity annotation, export manifest, `DataFolder` and
  `File.Contents` values (UNC and device-namespace paths such as `\\host\share`,
  `\\?\UNC\...`, `\\.\...` and `\??\...`, and local-looking paths that run
  through a symlink or junction) are normalized and compared as text with the
  keys of the operator-selected `Data` folder, and never reach `realpath`, so a
  tampered project cannot trigger an outbound SMB connection during
  verification. A `Data` directory, `expressions.tmdl`, export file or
  sampling manifest that is a link is reported without being opened, and the
  sampling scan no longer descends into junctions. An alias of the `Data`
  folder through a link or an 8.3 short name is no longer accepted. Document
  that generated TMDL, the manifest and the quality report carry the source
  workbook's absolute path, that a drive letter mapped to a share is treated
  as local, and that the generic project scanners do not test for links.

- Refresh the two French documentation PowerPoints: 15-slide overview/business
  case and 23-slide architecture/workflow guide, with editable diagrams,
  speaker-note references, the Hyper/source policy at generation (including the
  unchanged packaged-Excel copy into `Data/`), shared models,
  Prep/Fabric routes, optional Microsoft authoring tooling and separate quality
  gates. Consolidate their source into one generator with the compatible
  technical-guide entrypoint. Replace stale counts and unsubstantiated savings
  claims with dated evidence and an explicitly illustrative, adjustable
  effort/TCO model; document optional `python-pptx` authoring and rebuild commands.

- Write PBIR story/swap bookmarks as indexed `<name>.bookmark.json` files.
  Keep legacy bookmark discovery in static openability, parity and interaction
  evidence, and diagnose missing index targets instead of silently missing them.
  Normalize Gantt approximations before role construction so a source without
  a category preserves its measures in an explicitly annotated table rather
  than an invalid clustered bar. Omit a funnel's unsupported default value-axis
  toggle without silently dropping explicit source settings. Serialize bound
  data bars as `columnFormatting.dataBars` with metadata-only selectors and
  expression-wrapped colors/booleans, using the same formatter in both visual
  producers. Only when bound bars are emitted, upgrade legacy `matrix`/`table`
  to `pivotTable`/`tableEx` and record the compatibility adjustment; visuals
  without emitted bars keep their type. Document optional
  Microsoft authoring validation, separate from core migration dependencies
  and model/Desktop/refresh/deployment evidence.

- Resolve native Import relative file bindings against the original loose
  workbook/datasource directory, without reading or copying native rows.
  Preserve absolute paths and packaged-source configuration boundaries except
  for the separately documented unchanged packaged-Excel copy.
  Do not truncate native CSV physical width to the selected model-column count.
  Select the declared raw source columns after header parsing and before type
  or caption transformations, so unmodeled physical fields cannot collide with
  a caption rename; missing declared fields still raise an error.
  Merge explicitly declared physical columns into a sole partially populated
  source table, preserving their types instead of fabricating calculated
  placeholders; exclude Tableau pseudo-fields and leave ambiguous multi-table
  ownership unresolved.
  Explain unsupported native shapefiles with an explicit source-binding error
  instead of attempting JSON parsing. Keep Hyper/Fabric staging unchanged and
  document initial refresh notices, processing checks and Desktop cache saving.

- Recognize narrowly declared inline Tableau `Parameters` dependencies during
  source preflight without exempting missing real datasources. Export native
  Hyper geography columns to Parquet as WKT text while preserving names, order
  and nulls; keep other unsupported-type failures explicit and CSV behavior
  unchanged. Neither change establishes source-value or visual parity.

- In trusted local per-workbook batch generation, copy an explicitly declared
  Excel workbook packaged in a TWBX unchanged into the generated PBIP project's
  `Data/` folder and bind its absolute path before
  generating Power Query M. Do not select a similarly named loose file or
  convert/export Excel rows. Keep missing, ambiguous, unsafe or conflicting
  sources explicit. Uploaded jobs and shared-model/add-to-model workflows are
  outside this exception. Moving the project requires updating the absolute binding;
  the copy contains source data and must not be committed.

- Keep non-Hyper PBIP Import datasource-only: generate the connection, schema
  and Power Query M without exporting native rows. Loose native files and
  packaged non-Excel dataset files are not copied. Apart from the unchanged
  packaged-Excel copy described above, retain original file bindings for a later
  Power BI refresh. Hyper still exports its data to CSV/Parquet
  using the existing 10 MiB rule; Fabric keeps its separate staging behavior.

- Earlier storage-mode slice (before the database-first decision above):
  Hyper snapshots use Import; native sources
  without Hyper use DirectQuery when supported. Import-only files stay Import
  with a diagnostic, and the user can always force Import through `--mode import`
  or the local browser. PBIP automatic native Hyper export requires Parquet
  strictly above 10 MiB and CSV otherwise. Above-threshold SQLite-compatible
  inputs error unless CSV is explicitly selected; Fabric auto staging stays CSV.
  Add a documented decision diagram, bounded
  Hyper/SQLite/ZIP I/O, atomic CSV rewrites, configurable ZIP and row limits,
  export provenance and throttled progress in terminal/browser logs. Required
  Parquet uses the existing optional Hyper API; unavailable prerequisites and
  failed exports are explicit errors, not partial-success fallbacks. Capped
  and header-reader diagnostics remain limited data; the later full-Hyper
  contract above rejects them for PBIP generation. The central quality report
  records those limits before determining status and handoff.
  These changes do not establish native refresh parity.

- Refresh the maintained documentation for the local-browser product and
  folder-based CLI. Reconcile PBIR schema/theme constants, the 23-object
  extraction contract, 164-record visual inventory, connector aliases,
  package metadata versus roadmap tracks, and specialist ownership. Distinguish
  local paths from upload services, static checks from native runtime evidence,
  and parsed legacy flags from actual batch dispatch. Document the current
  VS Code single-file adapter limitation rather than claiming it generates
  projects. Preserve dated test/browser observations and historical release notes.
  Add a GitHub-oriented documentation hub, linked local SVG badges and refreshed
  illustrations without fixed success or release claims. Separate the
  863-test native refresh-binding slice from the earlier full-suite baseline,
  qualify Desktop opening instructions and show only active CI stages.
  Preserve images and bounded presentation HTML in the standard-library
  documentation publisher, rewrite guide/source links and keep code examples
  literal. Publish only allowlisted raster images and strictly validated passive
  SVGs; reject symlinks, Windows junctions, unsupported assets and active or
  malformed SVG content with file-specific errors. Preserve the maintained
  illustrations, accessibility metadata and local gradient/filter references.
  Add focused publisher regressions.

- Add the bounded source-checkout local browser UI and runner/launcher slice:
  `python web/local_server.py` or `run_web_ui.ps1`, standard-library serving
  on `127.0.0.1:8765` with default browser opening, opt-out and Ctrl+C shutdown.
  The backend accepts local source/output folder paths, bulk migration
  (including one-workbook folders), PBIP/local Fabric, culture/calendar,
  quality policy and resume; standalone Prep keeps its M/source-export route.
  Expose generated artifact reports and a filtered output ZIP. Native Power BI
  probing and Tableau/Power BI comparison are separately confirmed actions
  that may launch apps, refresh/access sources and save private screenshots;
  neither runs automatically. Reported browser acceptance verified public
  Superstore migration, artifact/log display and a download link, French UI
  polling, a 390px layout and both authorization dialogs with cancel submitting
  no job. Native runtime remains `not_run`. No folder/ZIP upload or Server
  workflow is claimed. The separate Streamlit workflow remains unchanged; this
  is not N5 operational acceptance.
- Removed the standalone Tkinter desktop UI and its Windows executable build;
  the local browser UI and PowerShell launcher remain supported.

- Fix stale Prep schemas through supported clean operations, aggregates, joins,
  automatic unions and unpivot. Validate declared output fields, reject missing
  columns/type conflicts and require deterministic split/pivot schemas rather
  than inventing columns. Plan workbook `--prep` binding without mutating inputs,
  report complete published-source coverage, and reject unmatched/partial or
  ambiguous bindings before atomically replacing datasource JSON. Unused
  auxiliary outputs no longer masquerade as reconnected workbook sources.
  Permit only the reserved `F_<n>_<subject>` → `S_F<n>_<subject>` convention with
  unique, exact published identity evidence, preserved from datasource metadata.
  Keep bound M overrides effective through TMDL partition collection.
  Convert observed `.v2018_3_3.Remap` explicit JSON-encoded TEXT maps in
  standalone nodes and grouped clean actions. Use simultaneous, exact
  case-sensitive lookup, preserving unmatched values and nulls; reject missing
  or non-string upstream fields and invalid/ambiguous maps. `groupMethodProps`
  is provenance for the materialized map, not fuzzy execution. Preserve this
  valid M through identifier healing and workbook binding into TMDL, covered by
  static source-to-TMDL tests, not native refresh/value execution. N1 remains
  partial (one observed dialect of eight); N2's first bounded Remap slice is
  delivered. The other seven clean dialects remain unsupported. **#81 is not complete.**
  Preserve #82/#83 container/DAG and standalone batch M+sources behavior (no
  standalone batch PBIP); generated M/TMDL is not refresh verification.

- Preserve authored `m_query_override` partitions through local-source auditing:
  missing inputs/stale connection metadata remain diagnostics, without replacing
  the query or claiming refresh success. Generated missing sources still fail
  explicitly. MCP and CLI quality inspection resolve the generated identity from
  project artifacts/metadata (including `P_<hash>`), rejecting ambiguity instead
  of reporting false missing artifacts under the source filename.

- Fix batch `--resume` to look up the same planned `P_<hash>` identity used by
  generation, retaining safe legacy-name markers and rechecking Desktop paths.
  Separate generator root validation from full-project validation so flat thin
  reports (shared models and Fabric) are not rejected for a layout they do not
  create; publish their `.pbip` only after content and actual path checks.
  Single-file checkpoints now complete only after postprocessing and the final
  path guard. Failed postprocessing/path checks invalidate the entry point and
  generation checkpoint. Resumed outputs are rechecked even with
  `--no-verify-open`; older single-file generation checkpoints are regenerated
  once because they do not prove postprocessing completed.

- For batch resume, use legacy marker-only fallback only when the checkpoint
  file is absent; an empty, malformed, non-object, or invalid-UTF-8 checkpoint
  forces regeneration with a warning, as do read failures. Failed or
  interrupted batch postprocessing retracts the PBIP entry marker using the
  planned identity, so retries regenerate rather than skip incomplete output.
  Batch checkpoint signatures now hash each workbook's effective configuration:
  manifest-resolved culture and calendar, requested Prep path and file-content
  signature, quality policy, `verify_open`, output format, model mode, and
  extraction mode. Changing an effective setting or Prep contents invalidates
  that workbook; unchanged effective settings and unrelated manifest entries do
  not. A requested but missing/unreadable Prep file cannot match a successful
  checkpoint. Older global-config signatures regenerate once under the new
  signature version. This is separate from the legacy marker-only fallback,
  which remains available only when the checkpoint file itself is absent.
  Roll back the in-memory checkpoint entry under the lock on any save
  `BaseException`, then propagate it: another worker can no longer persist an
  interrupted worker's uncommitted success. Five checkpoint-write fault
  scenarios cover partial writes, persistent/transient replacement locks,
  interrupted saves and two concurrent workers. Failed saves preserve the prior
  on-disk snapshot and clean temporary files; retries regenerate incomplete
  output, while a transient lock can recover without regeneration.
  Ten focused regressions cover effective manifest culture/calendar changes,
  unchanged overrides despite changed globals, unrelated manifest entries,
  Prep content edits and missing Prep, quality policy and `verify_open`
  changes, and one-time regeneration of old signatures.
  Successful workbook checkpoints now also record a bounded SHA-256 inventory
  of generated structural files. On resume, added, deleted, or content-edited
  inventoried files force regeneration; unchanged inventory can be skipped only
  with matching source/configuration signatures and a completed output marker.
  This is not full schema validation or an all-artifact audit: customer files
  under the project-root `Data` directory and Desktop-local `.pbi` state are
  excluded, and the inventory does not prove native refresh. Older successful
  checkpoints without an inventory regenerate once to establish a baseline.
  The legacy marker-only fallback remains limited to an absent checkpoint file;
  malformed/unreadable checkpoints force regeneration. Standalone Prep flows
  do not qualify for PBIP/Fabric completion-marker skipping.
  Validate each workbook's checkpoint entry, result, and optional `report_name`
  identity before reuse. Invalid entries log only the workbook key and reason,
  not checkpoint payload; only that workbook is regenerated while healthy
  entries remain reusable. A supplied identity is limited to the planned
  project name or source basename, and an omitted optional result/identity
  remains compatible with existing checkpoints.
  Capture workbook and requested Prep content signatures when each batch task
  starts, refreshing a queued task's Prep signature at that boundary; recheck
  the signatures before recording success. A workbook or Prep input that
  changes or becomes deleted/unreadable after capture fails explicitly,
  retracts the PBIP marker, and remains retryable. A requested Prep flow already
  missing at task start fails before the worker can report success. The
  checkpoint records the captured input digest, not a new digest taken after
  output generation. Eleven focused source/entry-stability cases and the
  missing-Prep preflight contract cover these boundaries. This compares
  before/after digests only; it does not provide input snapshots, atomic-input
  or continuous-monitoring guarantees, or protection against ABA changes.
  Fault-injection regressions also verify that failed Prep JSON dumping or
  replacement leaves existing datasource JSON intact and cleans the staged
  file; this verifies existing atomic-write behavior and is not a new Prep
  production fix. N3 remains partial; these checks do not claim full operational
  closure, Power BI Desktop or runtime validation.

- Preflight every discovered batch candidate's planned output destination
  before resume skipping, dry-run return, or output/checkpoint/log writes.
  Compare normalized Windows path identities case-insensitively, including
  path-budget-shortened workbook names and Prep-flow targets. Same-stem inputs
  with different extensions, a shortened project colliding with a Prep target,
  and case-only path aliases now fail explicitly with `VALIDATION_FAILED`
  (exit code 5) without generating outputs or overwriting existing checkpoint,
  PBIP, or JSONL log files. Rename conflicting inputs or place them in distinct
  noncolliding source subdirectories; names are not auto-renamed. Distinct
  subdirectories remain valid, and a single candidate's path-budget failure
  remains isolated from healthy siblings. Focused regressions:
  `python -m pytest tests/test_batch_output_collisions.py -q` — **7 passed**.
  This bounded result does not close N3 or claim Desktop/runtime validation.

- Stop injecting Power Query `Source = try ... otherwise #table(...)` guards
  during semantic-model generation and self-healing, for all connectors.
  Connection and navigation failures now propagate instead of reporting a
  successful empty refresh. Keep `wrap_source_with_try_otherwise()` as a
  documented compatibility no-op; preserve authored M and targeted value-level
  `try` handling. Spatial-file routing recognizes unwrapped generated sources
  without relying on fallback-table metadata. Existing generated projects are
  not rewritten by this change.

- Updated the CLI command reference for folder-based bulk generation and
  separate diagnostics. Corrected the `deploy` help text: the batch alias
  generates Fabric artifacts but does not deploy or execute a pipeline.

- Clarify that `openable=true` reports a static verdict, not successful Desktop
  loading or refresh. Native failures take precedence over a static pass.
  The relationship-triggered refresh failure reported in #84 remains
  unresolved without its exact reproduction; no relationship removal or
  typed-empty workaround is claimed as a causal fix.
- Type legacy Hyper metadata-only empty table literals using their declared
  column metadata, without adding rows or replacing unavailable-source errors.
  This independent schema-quality repair does not resolve bug report #84.
- Exclude disabled shadow extracts from active source routing. Bind a
  materialized extract over a native join/union only when a single logical
  object, exact extract identity and complete typed field mapping prove the
  binding. Preserve native relation/filter provenance and reject ambiguous
  bindings without partially redirecting fields.
- Separate Desktop row-count observations from refresh verification. Visible
  owned refresh errors, busy/pending state or unavailable UI inspection prevent
  refresh and screenshot verification, including errors discovered after render
  settling. Existing or partially loaded rows alone are not refresh evidence.
- Retarget combined-group field references through their owning table's exact
  rename ledger. Cross-table combined groups require an unambiguous active
  source-defined to-one path; inferred or many-to-many edges do not justify
  scalar lookup substitutions.
- Stage exact declared files from inside packaged TWBX archives before semantic
  source checks, rather than extracting them only after an unavailable-source
  partition has already been emitted. Reject ambiguous archive bindings and
  conflicting destination content; do not substitute an unrelated same-name file.
- Convert proven date/datetime plus numeric-literal day offsets to Power Query
  `Date.AddDays`, and normalize boolean literals without rewriting quoted data
  or field names. Uncertain date arithmetic stays in DAX instead of emitting M
  that fails for every row.
- Canonicalize calculation captions that repeat a bracketed Tableau identifier
  consistently across semantic-context maps and generated column/measure names.
  Preserve different explicit captions and genuine inner brackets. Literal
  `Number of Records` references can then be inlined in row calculations rather
  than producing invalid double-bracket DAX. Keep diagnostic-comment DAX in
  DAX instead of parsing its comment text as Power Query arithmetic. These
  generation fixes do not certify source availability or rendered visual parity.
- Extract worksheet and dashboard definitions from their direct workbook
  collections rather than nested metadata references. Preserve direct-root
  compatibility when no collection exists, and retain duplicate names that are
  actually present in the source. Support validated parameter-sized Tableau
  bins without replacing the parameter reference with an invented size.
  Extraction checks do not certify generation, refresh or visual parity.
- Export Power Query from final reconciled model partitions rather than stale
  pre-repair queries. Preserve private Calendar source scopes and persist their
  source-table provenance for synchronization after local CSV repairs.
  Materialize supported categorical dimensions at their verified local `FIXED`
  grain without unresolved measure dependencies. Preserve declared visual
  colors, percentage formats and continuous-date controls where supported.
  These targeted fixes do not certify workbook-wide rendered or semantic parity.
- Preserve Tableau logical-relationship aliases and complete comparison
  predicates, including composite/range conditions. These predicates are not
  emitted as ordinary Power BI model relationships. Compile a constrained
  subset of relationship-grain SUM calculations without RowID lookups or
  flattening unrelated measures. These cases require explicit datasource-scoped
  filter, unmatched-row and string-comparison policies; unsupported cases stop
  rather than inventing an equality relationship. See the logical-relationship
  policy requirements in `docs/KNOWN_LIMITATIONS.md`.
- Convert divisions in supported scalar DAX expressions, including ratios
  inside `FIXED` calculations, to `DIVIDE` without an alternate zero.
  Undefined rates remain blank rather than producing NaN or infinity;
  quoted slashes and unsupported expression syntax are left unchanged.
  Materialize supported `DIVIDE` expressions in Power Query with explicit
  null/zero-denominator handling. Conditional Tableau `COUNT` returns numeric
  zero for empty/all-null inputs without replacing undefined rates with zero.
  For eligible `null_extend` relationship-grain SUM calculations, numeric
  `IF`/`IIF` trees prove which left rows contribute zero and prune them before
  pair construction, preserving empty-versus-blank and duplicate-row behavior.
  Empty strings are not treated as nulls.
- Normalize nested Tableau Prep `loomContainer` graphs before conversion and
  analysis, rejecting ambiguous boundaries, cycles and dangling references.
  Share output classification and optional-null handling between parser and
  analyzer. Requested M conversion failures record `conversion_error` with a
  RED/error assessment; batch exports reject missing outputs or M queries
  instead of reporting success. Explicit `--prep` failures stop the affected
  workbook rather than silently continuing without its transformations.
- Keep calculated expressions in DAX when their M row dependencies are not
  available, instead of generating missing-field row errors. Convert M
  calculated-column values explicitly to their declared datetime type.
  Preserve year-only `DATEPARSE("yyyy", ...)` as an explicit January 1 date,
  and translate one-argument `DATE`/`DATETIME` casts using explicit `CONVERT`
  expressions. Locale-dependent `DATEVALUE` expressions stay in DAX rather
  than using different M parsing.
- Stage explicitly declared local files before semantic availability validation,
  resolving workbook-relative paths and bounded stale-root sibling paths without
  recursive basename substitution. Missing sources are counted as not found and
  left unstaged; conflicting resolved sources or ambiguous relocations raise
  errors. This does not certify Desktop refresh.
- Correct Tableau standalone `NULL` expressions to DAX `BLANK()` without
  rewriting quoted strings or field names. Convert nested `NULLIF(a, b)` calls
  to strict-equality DAX `IF` expressions, preserving blank versus zero/empty
  text distinctions.
- Correct PBIR aggregation identifiers (including distinct count), use
  datasource-scoped metadata for field resolution, and prefer physical-column/
  model type evidence over same-name foreign measures. Ambiguous provenance
  remains unbound rather than borrowed from another datasource. Discrete
  date/year fields avoid implicit sums; numeric aggregations on known
  non-numeric columns are rejected, with warnings in the projection path.
  These generator fixes do not certify Desktop rendering or source availability.
- Local Excel/CSV partitions now expose missing files or worksheets instead of
  replacing refresh failures with empty tables. Excel relation names normalize
  SQL-style quoting, and relation-specific CSV paths take precedence over shared
  connection filenames.
- Desktop diagnostics can explicitly launch a PBIP's declared report definition
  with `probe_desktop_open(..., launch_report_definition=True)`. The default PBIP
  launch is unchanged; report-definition launch is labelled separately and does
  not certify that opening the PBIP itself succeeds.

- Added an explicit folder-based Tableau / Power BI Desktop screenshot diagnostic
  (`scripts/compare_desktop_reports.py`). Fresh per-run source/output captures and
  a JSON/HTML side-by-side report expose missing pairs, unavailable applications,
  and capture failures. Only comparison-launched processes close after capture.
  Captures default to manual-review evidence, not parity scores or data-load
  verification. Optional `--screen-comparison local` adds deterministic,
  stdlib-only PNG pixel diagnostics without AI endpoints or network access in the
  comparison step; full-window metrics are not semantic parity or SSIM scores
  and do not change capture exit status. Tableau is not refreshed; the Power BI
  probe requests refresh/data verification, which may use network data sources.
  Migration does not
  launch this diagnostic automatically.
  Opt-in `--all-pages` inventories individual Tableau views and Power BI pages,
  verifies UI selection before capture, and reports inaccessible views and
  missing or ambiguous page correspondences explicitly. Initial-window capture
  remains the default. The all-pages HTML also displays accepted existing
  initial opening screenshots, expanded before page evidence, as
  page-identity-unverified evidence, excluded
  from verified page totals and per-page pixel comparisons.
  Business-review presentation now includes shorter messages, icon-enhanced
  cards, light neutral styling, and report/page navigation. Missing captures stay
  explicit; technical evidence remains collapsed by default but available, and
  opening captures stay separate and labelled page identity unverified.
  Screenshot links use byte-identical, content-addressed presentation copies
  beside the HTML to avoid browser failures on long Windows source paths;
  original captures and manifest evidence remain unchanged. This is
  presentation only: no new captures or parity claims. Generated-HTML tests and
  browser DOM checks cover language switching and navigation state, not complete
  cross-browser pointer or rendering validation.

- Screenshot comparison HTML (main and per-page) and unified migration-quality
  HTML (individual and consolidated) now offer a French/English selector, with
  a locally remembered preference when browser storage permits. Authored
  translations are embedded: no translation endpoint or external script is
  required. Titles, accessibility labels and dynamic navigation text switch;
  names, paths, raw diagnostics, JSON and screenshots remain unchanged. Shared
  report controls are bilingual. This translates authored interface text, not
  every report value or diagnostic; embedded source and technical content stays
  in its original language.

- Extend authored French/English interface text to eleven shared-template report
  types: artifact differences, cutover, dependencies, permissions, QA, recovery,
  subscriptions, global assessment, merge assessment, Prep lineage and server
  assessment. They default to English without a saved browser choice and reuse
  the shared language preference where browser storage permits. Names, paths,
  raw diagnostics, evidence, JSON and canonical status values remain unchanged.
  Standalone parity-registry, remediation, migration-planner and merge-report
  HTML, plus notebook/PDF dashboards, remain outside this extension. Localization
  needs no translation endpoint; existing network dependencies remain, including
  the Prep-lineage Mermaid CDN. No new migrations or Desktop captures are implied.

- Scatter generation now preserves Tableau Detail grouping separately from
  color/Series and keeps numeric measure and column bindings on their X/Y
  roles. Tooltip-only fields do not fill a missing axis or become Size for
  single-axis Circle/Shape plots; those plots become annotated tables that
  preserve their source fields rather than receiving a fabricated second
  scatter axis. The live Power BI Desktop outcome for
  `ScatterXIncorrectAggregate` remains `not_run` generally. The separate
  World Indicators typed-CSV root-fix verification below did show that
  workbook's Business scatter populated without an aggregate error.

- Hyper-to-CSV partitions now type physical CSV columns at the M `Source` step,
  immediately after headers and before derived calculations. Types use
  extraction metadata, with model `sourceColumn`/`dataType` fallback, and
  explicit `en-US` culture for invariant Hyper CSV values. In a live Power BI
  check of World Indicators, schema and data refresh verified numeric column
  types and successful `AVERAGE` queries; its Business scatter was populated
  without an aggregate error. This is workbook-specific evidence, not a
  general Desktop or all-workbook claim.

- Bind supported enabled single-object object-graph native/extract pairs to
  the exact packaged Hyper member, schema, and table. Preserve the logical
  table and physical-column mapping, and remove only a proven duplicate
  Extract table entry. Hyper API readers and CSV exports now read schema
  names through `SchemaName.name.unescaped`, matching the supported API.
  Exact-identity CSV staging preserves downstream calculated columns, groups,
  and bins instead of overwriting their M transformation steps.
  Tableau `class="bin"` calculations now retain their declared interval size
  and origin instead of becoming integer-typed copies of fractional source
  values; nested arithmetic preserves that interval formula in Power Query M.

- Tableau-to-Power BI generation is now batch-only across CLI, wizard, REST API,
  MCP, and web interfaces. To migrate one workbook, place it in a folder by
  itself. The legacy `POST /migrate` endpoint returns HTTP 410; submit a ZIP to
  `POST /migrate/batch` instead. File-based assessment and diagnostic commands
  remain supported.
- Fixed page routing for set-value and parameter actions to use source dashboards
  and worksheets consistently with URL/navigation actions. Removed unreachable
  DAX optimizer code containing undefined references flagged by F821.

- Added MCP owner-pull handoff and `agent_handoff_ack`. Owners can retrieve only
  their findings; `applied` ACKs require changed PBIP definition artifacts and
  a fresh quality report where the finding is gone. ACKs are in-memory only and
  do not dispatch agents or start review cycles. Durable status and automatic
  orchestration remain open in the roadmap.

- Direct Tableau URL actions now preserve their row-level target when the action
  points exactly to a field (`<[datasource].[field]>`). The generated semantic
  model marks that column as `dataCategory: WebUrl`, including calculated Tableau
  fields resolved through their generated captions. Static URLs continue to use
  action buttons. Composed or otherwise unsafe interpolated URLs remain omitted
  rather than becoming incorrect static links; their report-level presentation is
  still an open limitation.

- Tableau per-value aliases now migrate. A field whose values were renamed in
  Tableau ("North" shown as "North (N)") gets a generated
  `'<field> (Display)'` calculated column that maps each value to its label with
  a `SWITCH`, while the original column stays for filtering and joins. Measured
  first: of the three corpus workbooks that appeared to use value aliases, two
  were parameter value labels already carried by the parameter table's Name
  column, so the `alias_value` parity detector — which had been counting those
  parameter cases, the same over-count as the old data-blending floor — now
  excludes parameter names. The feature's parity status moves from
  `approximated` to `healed`, backed by an evidence probe on the generated
  `displayFolder: Aliases` column; SampleWB scores 100% parity with the alias
  evidenced.

- An action button is placed on the page its action came from. The call site
  filtered on `source_worksheet` — singular, a key the extractor never emits —
  so every action passed on every page and one action became one button per
  page: three Salesforce actions produced twenty-four buttons. Tableau names
  the endpoint as `dashboard` on `<source>` and `<target>`, and only sometimes
  as `worksheet`; both are now captured. All six `<target>` elements in the
  example corpus name a dashboard and no worksheet, which is why
  `target_worksheets` was empty everywhere and no drill-through page was ever
  built from an action.

- Tableau actions are read again. A real `<action>` carries no `type`
  attribute: the kind is a child — `<command command="tsc:brush">` for
  highlighting, `tsc:tsl-filter` for filtering, `<link>` for a URL. The reader
  looked only at `@type`, which is the dialect the hand-written sample files
  use, so **29 of the 45 actions in the example corpus — every action in every
  genuine workbook — were dropped**. All 45 are now typed.

- A URL action's target is read from where Tableau puts it: the `<url>`
  element's text, or `link/@expression`. Reading the `@url` attribute returned
  nothing, so URL buttons shipped pointing at an empty string. A button is now
  created only when the target is a static link; Tableau usually interpolates a
  field (`https://crm/customer/<customer_id>`, `<[ds].[Link]>`), which is a
  per-row value a button cannot hold. Those report as unmigrated rather than as
  a button that goes nowhere — there were 24 such buttons on one workbook.

- The generation path's dependency on `visual_generator` is now pinned. The
  module reads as the visual builder, but production imports ten names from it —
  three lookup maps and seven helpers — and builds its visuals in
  `pbip_generator`. Its other 48 top-level functions are referenced by no
  production code, and 38 of those are named by a test, so the module read as
  covered. A test now records the real surface, so wiring a builder in is a
  decision rather than an accident.

- `pbip_generator.py` no longer carries a UTF-8 BOM. It was the only file in the
  repository with one, and it makes `ast.parse` reject an otherwise valid file —
  quietly excluding the largest generator from any static scan. A test now
  refuses a BOM anywhere in the source tree.

- Tableau packed-bubble sheets become treemaps instead of tables. With Rows and
  Columns empty, a measure on Size with a dimension on Colour is one shape per
  category sized by the measure — which is what a Power BI treemap draws. A
  scatter chart was the nominal mapping but needs an X and a Y these sheets do
  not have, so it would have degraded straight back to a table. Four more
  example sheets now carry a real visual.

- Filters now carry the values they filter to. The workbook-level reader looked
  for `<value>` children, a shape Tableau does not write — members are the
  `member` attribute of a `<groupfilter>` — so all 167 filters in the example
  corpus reported no values, and the generator correctly refused to emit a
  categorical filter with an empty condition. Three workbooks therefore shipped
  reports with no filter at any level. The worksheet-level reader already read
  the real shape, so both now share one function and cannot disagree about the
  same XML. 67 filters recovered their values; 19 report-level filters are now
  generated where there were none.

- A Tableau top-N filter is no longer migrated as a bound on the measure.
  `class="topn" direction="top" max="10"` means "the ten largest", but its
  cut-off was read as a range and emitted as `amount <= 10`. It is now
  classified as top-N; expressing it as a Power BI TopN filter remains
  outstanding, so the filter is absent rather than wrong.

- Tableau KPI cards no longer arrive as data tables. A sheet that leaves Rows
  and Columns empty and puts its measure on the Text shelf is Tableau's
  "big number" card, but both the `Text` and `Automatic` marks fell through to
  a grid — 28 of the 181 example worksheets became a table, 16 of them named
  "KPI Card", "Ranking" or "Card". Such a sheet now becomes a Power BI `card`,
  or a `multiRowCard` when several measures share the Text shelf. Sheets with a
  real field on Rows or Columns are untouched, and a Size encoding still marks a
  packed-bubble plot rather than a card. Corpus: 28 table-like worksheets → 12.

- Parity evidence now distinguishes "we looked and found nothing" from "nothing
  looked". Both were reported as `source_only`, and only 8 of the 32 tracked
  features had a probe at all, so the headline read 36% coverage when three
  quarters of it had never been checked. Evidence is now `evidenced`,
  `not_found` or `not_checked`, unprobed features are kept out of the
  denominator, and coverage reads 77.2% over what is actually verified with the
  unchecked count stated beside it.

- A Power BI parameter is no longer evidenced by any table containing the word
  "measure". Parameters are confirmed by the table shapes the generator really
  emits for them (`GENERATESERIES`, `DATATABLE`, `NAMEOF`), and hierarchies,
  sort-by-column and native SQL queries gained probes of their own. Probes were
  added only where they identify their feature specifically: a measure proves
  some calculation converted but not which kind, so no calculation feature
  claims one.

- Pre-migration assessment warnings now reach the remediation queue as separate,
  addressable entries. A single "assessment contains warnings" line stood in for
  19 warnings spanning 6 categories and 13 distinct checks across the example
  corpus, all attributed to one owner with one action, and it discarded the
  detail and recommendation each check already carried. Warnings are now routed
  by assessment category: connector, volume and licensing warnings go to the
  deploying tenant as decisions, conversion warnings ask the owning agent to
  confirm its approximation, and the rest is recorded as context. Blocking
  failures are named rather than counted. Verdicts are unchanged.

- Semantic lineage no longer reports generated and calculated objects as
  orphans. The resolver matched every target against source tables and columns
  only, so What-If tables named after their parameter, calculated columns whose
  source is a calculation, and columns a join merged in from another table
  could never resolve — 120 records across 12 of the 26 example workbooks. Each
  now resolves against the category it comes from, taking the count to zero and
  moving four workbooks from WARN to PASS.

- The Power BI Desktop probe now states what it actually verifies. All 26
  migrated example projects launch Desktop and survive the settle window — but
  so does a project whose semantic model has been deleted, because Desktop
  reports content errors in a dialog and keeps running. The probe reports
  `verified: process_survival` and carries that limitation in its payload, so
  an `opened` verdict cannot be mistaken for proof that a project loaded.

- Parameter usage is no longer counted as data blending. Tableau exposes its
  parameter container as a pseudo-datasource, so referencing a parameter looked
  like a cross-datasource blend: all 15 blend records in the example corpus
  named it, and none was a genuine blend. The parity detector now reuses the
  distinction `blend_graph` already made, lifting the lowest corpus parity
  score from 90.9% to 96.4% and the mean to 99.7%.

- Tableau field aliases that rename an aggregated field now survive migration.
  Tableau aggregates implicitly, so an author renaming `sum:F: GDP (curr $)` to
  "GDP (US $'s)" had no named object to carry the caption and it was dropped —
  none of the 17 such aliases in the example corpus reached the model. A named
  measure is now generated for each, added rather than renamed so existing
  references stay valid. Parity for `feedback_dashboard` rises from 91.7% to
  100%.

- Tableau colour encodings are no longer dropped. A colour encoding is stored
  in two places — the worksheet names the field and the palette, the datasource
  holds the per-value colours — and only the first was read, so workbooks lost
  their colours. The halves are now joined and custom palettes resolve against
  their document-level definitions; across the example corpus 46 visuals gained
  colour that previously vanished. The readiness assessment counts those colour
  rules rather than a `conditionalFormatting` key no extractor produces.

- The consolidated quality report now carries the preceptorship review. When a
  `preceptor_report.json` sits beside the project, its coaching enters the
  remediation queue as a repair finding tagged for the owning agent, together
  with the fix text and the file the finding was raised against — the report
  previously said what was wrong but never how to correct it. This is a report
  handoff, not automatic agent dispatch or repair. The CLI review is on by
  default and can be skipped with `--no-preceptor`; review evidence remains
  optional, so a missing report is recorded as `not_run`.
- Preceptor review now reads the shapes the generator actually writes.
  Annotations recording the original Tableau formula are no longer scored as
  leaked DAX; `definition.pbir`, report-level filters (`filterConfig`), date
  dimensions and dashboard-placed worksheets are each resolved through the
  producer's own vocabulary. The M dimension previously inspected fenced
  blocks, which hold calculated-table DAX rather than M, so it scored every
  workbook 5/5 without reading a single M partition; it now parses the bare
  `source =` partitions and catches real `if`/`else` and quoting defects.
- Internal hardening and confidentiality cleanup. Prior release history was intentionally removed.

## v44.0.0

The [package metadata](pyproject.toml) declares `44.0.0`; publication status is
unverified here. Detailed historical changelog entries have been intentionally
cleared.
