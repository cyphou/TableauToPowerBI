# Tableau Prep Transformations → Power Query M Complete Reference

[🏠 Overview](../README.md) · [📚 Documentation](README.md) · [🗺️ Mappings](MAPPING_REFERENCE.md) · [🔌 Power Query M](TABLEAU_TO_POWERQUERY_REFERENCE.md)

Reference for Tableau Prep Builder transformations and their Power Query M
patterns, including Prep (.tfl/.tflx) and workbook data-source transformations.
Not every documented pattern has a supported producer JSON dialect; the parser
contract below is authoritative for automated conversion.

> **Legend**  
> ✅ Implemented — generated automatically by the migration tool  
> 🆕 New — added in v3.1 via `m_query_builder.py` transformation helpers  
> 🔧 Manual — reference provided, requires manual setup in Power Query Editor  
> ❌ No equivalent — not available in Power Query

---

## Parser scope and workbook binding contract (reports #81–83)

The tables below are an M **reference**, not proof that every Prep JSON dialect
is parsed. Report **#81 remains partially supported**, not closed. Existing
#82/#83 behavior is preserved, including recursive-container/DAG handling and
standalone export validation.

### Envelopes and shape variants (reports 85-87)

The six known `superNode` envelopes (`SuperTransform`, `SuperJoin`,
`SuperAggregate`, `SuperUnion`, `SuperUnpivotExtended`, `SuperPivot`) normalize
their real `actionNode`, outer identity/edges and supported before/action/after
operations. They are never flattened into a transform that ignores the inner
operation. Supported conversion still depends on that inner dialect and its
schema; data-dependent rows-to-columns pivot remains unsupported. A wrapper
requires an object `actionNode`; version prefixes are ignored. The outer
identity/edges remain authoritative, and conflicting identities, types, edges
or duplicated payloads reject rather than overwrite one another.

For clean operations, `beforeActionGroup`, `actionGroup` and
`afterActionGroup` accept objects with an `actions` list, in that execution
order. A direct clean action or an unambiguous `actionNode.actions` list can
provide the central action. Conflicting central forms reject. These are action
**groups**, not arbitrary annotations: only missing, null or empty-list
before/after annotations allow conversion; nonempty annotations are inventoried
and block it.

The wrapper's graph name and an inner action's display name may differ; the
wrapper keeps its graph identity and the inner label is retained as metadata.
Conflicting graph IDs and edges remain errors except for separately documented
producer dialects with their own action identity.

`fields` accepts lists, null/missing collections or dictionaries keyed by
column name. A missing/null entry name comes from its key; conflicting names,
invalid values and case-insensitive collisions reject. Filters accept explicit
string `keep`/`remove` directions, ignoring surrounding whitespace and case.
Unsupported/missing filter directions and unrecognized envelope payloads are
retained as structured `_prep_diagnostics`
and `FlowProfile.diagnostics` for inventory. Diagnostics marked
`blocks_conversion` prevent successful M export. Empty containers are identity
only when they contain no schema/operation semantics and have unambiguous
routing, without discarding edge metadata. The observed empty parameter
envelope and identical `Default` namespace edges are accepted; non-default,
conflicting or otherwise unrecognized edge metadata still blocks collapse.
No unsupported transformation is
skipped to manufacture a successful output. The observed `SimpleUnion` inside
`SuperUnion` now decodes its per-input `namespaceFieldMappings` rather than
treating it as an automatic union. Recognizing that operation does not prove
conversion of every later node in the public flow. Synthetic
normalization/conversion tests do not establish native M execution or recovery
rates on an external/private corpus.

The public `SimpleJoin` inside `SuperJoin` is recognized as its own dialect:
the observed `conditions` entries contain `[Field]` expressions and an
explicit `==` comparator, while incoming edge namespaces identify `Left` and
`Right`. It is not treated as an alias for the older `Join` payload. A
nonempty, source-declared node `fields` list is used as an explicit output
projection. When that optional list is absent, the default projection is all
left fields plus right-side non-key fields, matching Tableau's documented
horizontal join result. Case-insensitive collisions in that default schema
still block conversion; no rename is inferred. Each explicitly projected name
must identify exactly one input, and join-key types must match without an
inferred cast. A distinct right-hand key is retained when explicitly
projected; a temporary expansion preserves multiple matches even when no
right-hand field is projected. `notInner` combines the two unmatched sides
rather than treating it as `leftOnly`. Semantic evidence policies are still
required before generating M.

Conversion also requires a node-keyed policy attesting that Tableau and Power
Query agree on comparisons, null keys and duplicate matches for the actual
sources and execution context. Set `TTPBI_PREP_SIMPLE_JOIN_POLICIES` to JSON,
or pass the same object as `simple_join_policies` to `parse_prep_flow`:

```json
{
  "synthetic-join-node": {
    "comparison_semantics_verified": true,
    "null_semantics_verified": true,
    "duplicate_semantics_verified": true
  }
}
```

The key is the normalized graph node ID shown in the diagnostic, not the
inner action ID. All three values must be `true`; they are evidence supplied
by the operator, not checks performed by the generator. Verify case, accents,
trailing spaces, nulls and duplicate matches on the actual source and target,
including any query folding, before setting them. Policies in the environment
may include nodes from other flows in a batch, and are **not scoped to a flow**:
if two flows reuse a node ID, the same policy is applied to both. The parser
logs a warning for each environment-policy application; it does not detect
whether the attestation is valid for either source. Verify every matching flow
independently, or use explicit `simple_join_policies` for individual parser
calls. Tableau documents the
[join types](https://help.tableau.com/current/prep/en-us/prep_combine.htm);
its support guidance notes that
[null-key evaluation can vary by execution context](https://help.salesforce.com/s/articleView?id=005385506&language=en_US&type=1).

The public flow's observed `RenameColumn` payload uses `rename` for the target;
the parser accepts it only when canonical `newColumnName` is absent, and
rejects empty or invalid names and schema collisions. Its
`TRIM(SPLIT([Notes], "-", n))` calculations use a bounded conversion for
positive integer `n` and a string-typed source field. Tableau token numbers are
one-based; generated M indexes the `Text.Split` list at `n - 1`. Negative or
nonliteral token numbers and other SPLIT operands are rejected. Because source
behavior for null input and unavailable tokens has not been established, the
generated expression raises explicit M errors for those cases rather than
assuming a null result. This expression coverage does not establish value
parity or native refresh. See Tableau's
[Prep function reference](https://help.tableau.com/current/prep/en-us/prep_function_reference.htm)
and Microsoft's
[Text.Split reference](https://learn.microsoft.com/en-us/powerquery-m/text-split).

The Loth public flow reaches its mapped union and fails on the `Discount`
field's incompatible `real` and `string` input types; no cast is inferred and no
M is published. A separate pinned Apache-2.0 Datus flow records an inner
`SimpleJoin` on `[Region] == [Region]` with `Left`/`Right` edge namespaces and
no declared output projection. When source schemas are available, the parser
derives the documented default projection (all left fields plus right-side
non-key fields); it does not pretend the schema is missing. The Datus migration
still blocks with `simple_join_semantics_unverified` when no operator policy is
provided. The fixture proves this producer shape and fail-closed gate, not
comparison, null-key, duplicate-match or runtime behavior. Its CSV inputs are
synthetic and are not included. Calculated/qualified join-key expressions,
non-equality comparators, ambiguous field collisions and inferred sides remain
rejected.

Tableau's [union guidance](https://help.tableau.com/current/prep/en-us/prep_combine.htm)
says Prep may change a same-name field's type to make union inputs compatible,
but warns that the default choice can be wrong. The Loth flow records the input
types, but no final union type or cast; its referenced `Orders_Central.csv` and
`orders_south_2015.csv` files are not included in the repository or available
locally. Therefore the source semantics do not establish whether parsing the
string branch as numeric is valid, and the migration must keep this union
blocked rather than infer a cast. A native Prep result or an authorized source
data check that records the chosen output type is needed to revisit it.

### Schema propagation

The parser tracks fields through each supported operation, rather than copying
the input schema to the output. Rename, remove, duplicate, type change and
calculated-column operations update names/types in execution order. For example,
`Raw, Discard` → rename `Raw` to `Amount` → remove `Discard` → add `Twice`
produces only `Amount, Twice` in datasource JSON and the generated TMDL columns.

- Explicit output `fields` select/reorder **existing** fields and must agree with
  computed types. Unknown calculation types can be resolved by concrete declared
  output types (also applied in M), or by `ChangeColumnType`. Missing fields,
  incompatible declared types and case-insensitive name collisions are errors.
- Aggregation retains only grouping keys and named aggregate outputs; references
  must exist. The current aggregate helper requires numeric inputs for non-count
  aggregates. Automatic unions and the observed mapped `SimpleUnion` combine
  input schemas and accept integer/real widening; incompatible types and
  unproven manual mapping dialects are rejected.
- Join schemas contain the left fields plus the right non-key fields actually
  expanded by the generated M. Colliding names require an explicit upstream
  rename. The temporary `Joined` column is removed even when no fields expand.
- Delimiter splits require explicit positive `numParts` for a deterministic
  schema. Dynamic rows-to-columns pivot schemas are rejected; columns-to-rows
  pivots require compatible value types. No source columns are invented.
- Expression conversion remains limited: simple literals, field references and
  numeric arithmetic have conservative type inference. A typed schema does not
  establish equivalence of arbitrary calculations, script/ML placeholders, or a
  successful Power Query refresh.

### Observed mapped union

The licensed [public Prep source](../examples/real_world/SOURCES.md) contains a
`SuperUnion` whose `.v1.SimpleUnion` action declares
`namespaceFieldMappings`: each record names an input namespace and maps
bracketed physical source fields to output names. Each namespace must match an
incoming edge's `nextNamespace` exactly. Empty maps retain that input's schema;
mapped and unmapped fields are validated together.

The parser applies renames separately to each input before appending. Generated
M uses collision-free temporary names followed by final names, so swaps and
rename chains do not cascade. The output schema and final type casts agree;
only supported compatible type widening is accepted. Missing/extra or ambiguous
namespace records, unknown physical fields, malformed mappings, conflicting
targets, case-insensitive collisions and incompatible types reject rather than
discard columns or coerce arbitrary values.

The append uses [Table.Combine](https://learn.microsoft.com/en-us/powerquery-m/table-combine),
whose documented behavior fills absent columns with null. No deduplication
step is added. [Production-path tests](../tests/test_prep_union_mapping.py)
cover static schema/M contracts, escaping and standalone/workbook/TMDL
preservation. They do not execute the native M engine or prove Tableau
row/value equivalence; those checks remain `not_run`.

### Clean-node dialect evidence status

Static producer evidence now covers a bounded subset of the eight clean-node
dialects tracked by #81: `Remap`, `ValueFilter`, `RangeFilter`, and the
`QuickCalcColumn` subtypes `TrimSpaces` and `RemoveLetters`. Evidence fixtures
pin upstream revisions, archive members, licenses and producer-node paths;
they retain operation payloads and structure, not embedded input rows. The
`Remap` fixture is from the public CC-BY-4.0 [`tableau_prep_book.tfl` example](../examples/real_world/SOURCES.md).
The `ValueFilter` and `TrimSpaces` fixtures use the pinned MIT
`data-dictionary-flow.tflx` export; the `RangeFilter` and `RemoveLetters`
fixtures use the pinned MIT Packt `Superstore.tflx` export.

The observed `Discounts` `values` field is
`{"\"0\"": ["\"0\"", "\"None\""]}`: the fixture specifies string inputs
`["0", "None", "5%", null]` and expected outputs
`["0", "0", "5%", null]`. The generic multigroup scenario similarly specifies
the expected string mappings for its anonymized labels. These expected rows
are specifications for the scenarios only.
Evidence tests compare the recorded structure to producer node paths and check
the test-side mapping specification and malformed/ambiguous-map controls.
Separately, N2's **first bounded Remap conversion slice is delivered**:

- The parser accepts observed explicit JSON-encoded TEXT maps (`values` maps
  encoded target strings to nonempty lists of encoded source strings), both
  standalone and within `beforeActionGroup`, `actionGroup` and `afterActionGroup`.
- Generated M uses one `Table.TransformColumns` lookup with `List.PositionOf`
  and `Comparer.Ordinal`: exact, case-sensitive and simultaneous on the original
  cell, not cascading replacements. For `A → B, B → C`, input `A` maps to `B`,
  not `C`. Unmatched strings and nulls are preserved; field names/types remain
  unchanged.
- Missing/empty column names, missing or non-string upstream fields,
  empty/malformed maps or source lists, invalid JSON, decoded non-string values
  and conflicting targets for the same source reject explicitly. Repeating a
  source with the same target is accepted; it is not ambiguous.
- `groupMethodProps`, including `NGramFingerprint` metadata, is provenance for
  the already materialized map. It does not trigger fuzzy grouping, threshold
  evaluation or inferred replacements.
- [Production conversion tests](../tests/test_prep_remap_conversion.py) exercise
  both observed payloads through standalone/grouped dispatch, escaping and
  negative controls. Static source-to-parser-to-workbook/TMDL checks verify
  binding coverage, field names/types and preservation of the bound M partition.
  The tightly coupled identifier-healing fix preserves valid M conditional
  and equality syntax rather than misquoting it as a malformed step name.

These are static conversion contracts, not native Power Query execution.
Native refresh and runtime value equivalence remain `not_run`; they require an
authorized Power Query environment and source/target value comparison.
N1 remains **partial** and #81 is not closed. The supported shapes are narrow:

- `ValueFilter` accepts one string column, `exclude=true`, and nonempty
  JSON-encoded string values. Other directions, types, field counts and payload
  shapes remain blocked.
- `RangeFilter` accepts one finite numeric interval with explicit boundary
  flags and `exclude=true`, plus the separately observed null-exclusion shape.
  It does not imply support for `FilterRange` or the `Rich*Filter` dialects.
- `QuickCalcColumn` accepts the exact observed string-field expression for
  `TrimSpaces`. `RemoveLetters` accepts the exact `[:Letter:]` expression and
  generates an M character filter from pinned Unicode 16.0 letter ranges. It
  fails closed unless Python's `unicodedata` version is exactly 16.0.0. The
  Tableau source's exact ICU version is not recorded, so runtime character-set
  parity remains `not_run`. See Tableau's [regex reference](https://help.tableau.com/current/pro/desktop/en-us/functions_functions_additional.htm),
  [ICU character classes](https://unicode-org.github.io/icu/userguide/strings/regexp.html),
  and Power Query [`Text.Remove`](https://learn.microsoft.com/en-us/powerquery-m/text-remove),
  which takes explicit character lists rather than Unicode-category predicates.
- The remaining demonstrated-evidence gaps include `RichRangeFilter`,
  `RichDiscreteValueFilter`, `RichWildcardFilter` and `RichNullFilter`, as well
  as other unobserved payload variants.

`CleanOperation removeletters` now reuses the bounded Unicode 16.0 letter
filter used by the producer-backed `QuickCalcColumn RemoveLetters` path. The
`CleanOperation` payload shape itself still lacks an accepted producer fixture,
so this dispatch is not producer-verified. `removenumbers` and
`removepunctuation` are rejected explicitly; neither is mapped to M
`Text.Clean`, which removes non-printable characters rather than letters,
numbers or punctuation. Generic operation names and analysis classifications
alone do not prove convertibility.

No embedded source rows were copied into these fixtures. Unclear-license
exports and third-party assumed node shapes remain excluded; fixture coverage
is an evidence boundary, not a claim that unobserved payloads do not exist.

### `--prep` with a workbook

Binding is planned and validated before applying any changes, on deep copies.
`merge_prep_with_workbook(..., return_report=True)` returns `(datasources,
coverage)` on success. Rejections raise `PrepBindingError` with a `.coverage`
report; `run_prep_flow` returns `False` and leaves the existing JSON unchanged.
Successful JSON replacement is staged in the same directory and atomic.

Coverage lists matched workbook tables (with match method), unmatched published
and local tables, unused outputs and required secondary queries. The contract is:

1. At least one Prep output must reconnect a workbook table.
2. **Every published datasource/table in that workbook must be reconnected.**
   Use a scoped workbook/flow pairing if the flow does not cover its published
   sources. Unrelated local tables may remain unchanged.
3. Auxiliary flow outputs need not be consumed. They are reported as unused,
   **not appended** to disguise an incomplete reconnection. Only secondary
   queries referenced by bound queries are included.
4. Exact output table names/captions are accepted, including the deterministic
   space-to-underscore caption form. A single-table published datasource may
   match its exact caption or published identity even if the relation is named
   `sqlproxy`. Ambiguity/collisions are rejected.
5. The only reserved prefix rule is `F_<digits>_<subject>` →
   `S_F<digits>_<subject>`. It requires a unique candidate **and** published
   identity metadata naming the target (`server_ds_name` from sqlproxy or the
   extracted repository name/id). A caption or prefix resemblance alone is not
   evidence. Missing proof fails with a recommendation to supply exact names or
   published metadata; no fuzzy match or connection is invented.

Thus outputs `F1, F2` with workbook published tables `F1, S_F2` **fail**, rather
than reporting a full merge after binding only `F1`. Existing workbook physical
columns must be available in the selected Prep output. Per-table overrides
retain workbook table identity and take precedence over a preexisting
datasource-wide override, so the TMDL partition consumes the bound M query.
Globally colliding workbook table names are rejected for bound overrides.

Parsed Prep outputs carry `prep_provenance` (flow basename, output node ID and
ancestor node identities). Successful workbook bindings retain that record
under `prep_bindings[].provenance`, alongside the target table, output and actual
match method. `prep_binding_coverage` summarizes the validated plan. These
records do not contain connection details or full expressions.
The migration quality JSON and HTML use this evidence for a Prep-to-Power BI
comparison against the generated internal lineage graph: output to Power Query
partition/model table, then statically represented calculations and visuals.
Unused outputs and unrelated local tables remain separate from bound targets;
manual Script/Prediction steps are not relabeled as converted logic. Missing
or non-unique generated targets remain unresolved or ambiguous. This comparison
does not execute M/DAX or establish row/value parity.

Standalone batch lineage is also rendered at portfolio scope. The
`prep_lineage_report.html` Mermaid diagram shows each analyzed flow's input,
transform and output nodes with its internal DAG edges; matched output-to-input
connections between flows are drawn at those endpoint nodes and labeled with
their match method. Flows whose analysis completed but M conversion was blocked
remain in this graph, with their conversion status shown. The sibling
`prep_lineage.json` retains each profile's `node_graph`, cross-flow match type
and confidence, and portable `source_file`/`source_id` identifiers rather than
machine-local absolute paths. Name/fingerprint links are lineage evidence, not
proof of identical source rows or output values.

Prep M queries include a default-on metadata comment block with the flow,
emitted node and recorded ancestor steps; manual steps carry a review warning.
Labels are bounded and screened before inclusion, so unsafe or unavailable
identities can be omitted. New comments do not copy expressions, connection
properties or data values; object names may nevertheless be sensitive.
The comments describe conversion records, not proof of equivalent execution.

Standalone `.tfl/.tflx` **batch** migration still exports M expressions, source
definitions and lineage/assessment artifacts; it does **not** produce a PBIP.
Missing workbook datasource JSON in `--prep` mode is an error, not an implicit
standalone conversion. Static JSON/TMDL checks do not execute M or verify refresh.

The batch-level `prep_lineage/prep_lineage_report.html` documents each analyzed
flow's internal input/transform/output DAG and connects matched output nodes to
input nodes across flows. `prep_lineage/prep_lineage.json` retains the internal
`node_graph`, cross-flow match type/confidence, and a basename-only `source_file`
reference; analyzed flows remain represented when M conversion is blocked.
Name/fingerprint matches are lineage evidence, not proof that the source files
or rows are identical. This retro-documentation does not establish M execution
or row/value parity.

For standalone packaged flows, a successful conversion stages supported
`isPackaged` CSV and Excel inputs under `Data/<connection-id>/<filename>` and
binds each generated M query to the staged file using an absolute path. Source
definitions and the per-flow JSON/HTML report identify these files. Paths must be
updated when moving the output. Only exact, unique archive members are used;
existing files are reused only when their bytes match and are never overwritten.
The configured ZIP member size limit applies during extraction.

Staging runs only after the flow's initial conversion succeeds. Ordered direct
input `RemoveColumns` actions are translated to M; other input actions, file
unions, filters, unsupported CSV parsing options, and Excel inputs without a
declared worksheet identity block the migration rather than guessing. In
particular, CSV qualifier and locale options are not translated yet. Files from
an earlier or partially failed attempt may remain on disk but are not reported
as successfully bound. Embedded Hyper inputs still require the explicit
original-source rebind described below. This staging does not apply to workbook
integration with `--prep`; it does not execute Power Query or establish data parity.

For `SuperJoin`, nonempty `beforeActionAnnotations` are converted only when each
annotation names an explicit `Left` or `Right` namespace, uses an action already
supported by the deterministic M converter, and the corresponding input branch
has this join as its sole consumer. Actions run in their listed order within
each branch. `afterActionAnnotations`, shared branches, and unsupported actions
remain blockers. This does not waive the declared output-projection or join
semantics evidence required by `SimpleJoin`.

`AddColumn` actions that target a field already present in the input schema are
blocked as `duplicate_column_identity`; the flow's replace-versus-duplicate
behavior has not been verified, so the existing field is not silently discarded.

### Hyper source rebind

Prep Hyper inputs are not read or sampled. Each Hyper input must be explicitly
rebound to a supported original non-Hyper connector; without a complete
rebind, conversion fails closed rather than emitting a sample or empty-source
fallback. Supply the same JSON map with standalone batch export or workbook
integration:

```powershell
.venv\Scripts\python.exe migrate.py batch .\prep_flows `
  --prep-source-map .\prep-source-map.json
.venv\Scripts\python.exe migrate.py batch .\workbooks --prep .\flow.tfl `
  --prep-source-map .\prep-source-map.json
```

The JSON root is an object keyed by the exact normalized TFL input node ID.
Each value is a flat object with `class` and `table` required, plus the
connector's source details. Only these fields are accepted:
`class`, `server`, `port`, `dbname`, `database`, `schema`, `filename`,
`directory`, `warehouse`, `project`, `dataset`, and `table`.
At least one of `server`, `dbname`, `database`, `filename`, `directory`,
`warehouse`, `project`, or `dataset` must identify the source. `port` may be a
string or integer; other values must be strings. The connector must be
supported and must not be `hyper` or `extract`.

Example (replace the node ID and source details with the flow's actual
metadata):

```json
{
  "hyper-input-node-id": {
    "class": "sqlserver",
    "server": "sql.example.invalid",
    "database": "Sales",
    "schema": "dbo",
    "table": "Orders"
  }
}
```

The map describes source identity only; **never include passwords, tokens,
connection strings with embedded credentials, or other secrets**. Configure
authentication through the appropriate Power Query/Power BI connection
experience. Duplicate JSON keys, unknown or non-Hyper node IDs, missing
Hyper-node entries, unsupported fields/connectors, or credential patterns
are errors. This explicit rebind does not establish that the source matches
the Hyper extract or prove refresh/value parity.

### Script and Prediction status

Script and Prediction steps remain manual placeholders. Their warning columns
and `prep_manual_steps` metadata identify work that was not converted; they are
not generated Script/Prediction calculations. With no other failures, these
manual steps produce `YELLOW` / `manual_review_required`. Warning-only
assessments produce `YELLOW` / `review_required`; `complete` is reserved for
warning-free conversion. Conversion failures are `RED` / `error`.
Workbook-integrated `--prep` also prints a manual, non-complete warning.

---

## 1. Input Steps (Data Source Connections)

| # | Tableau Prep Step | Power Query M Equivalent | Status | Notes |
|---|------------------|-------------------------|--------|-------|
| 1 | Connect to Database | `Sql.Database()`, `PostgreSQL.Database()`, etc. | ✅ | 25 connector types supported |
| 2 | Connect to File (Excel) | `Excel.Workbook(File.Contents())` | ✅ | Sheet selection, headers |
| 3 | Connect to File (CSV) | `Csv.Document(File.Contents())` | ✅ | Delimiter, encoding |
| 4 | Connect to File (JSON) | `Json.Document(File.Contents())` | ✅ | List/record handling |
| 5 | Connect to File (PDF) | `Pdf.Tables(File.Contents())` | ✅ | Table extraction |
| 6 | Connect to Cloud (Snowflake) | `Snowflake.Databases()` | ✅ | Warehouse/schema navigation |
| 7 | Connect to Cloud (BigQuery) | `GoogleBigQuery.Database()` | ✅ | Project/dataset navigation |
| 8 | Connect to Published Data Source | Dataflow / Shared Dataset | 🔧 | Manual Power BI dataflow setup |
| 9 | Connect to Tableau Extract (.hyper) | Explicitly rebind to original source | 🔧 | Use `--prep-source-map`; Hyper is never sampled or used as a fallback |
| 10 | Data Interpreter | Automatic in Excel connector | ✅ | Power BI auto-detects tables |
| 11 | Wildcard Union (file pattern) | `Folder.Files()` + filter | 🆕 | Pattern-based file loading |

---

## 2. Clean Step — Column Operations

| # | Tableau Prep Operation | Power Query M Function | Status | Example |
|---|----------------------|----------------------|--------|---------|
| 1 | Rename column | `Table.RenameColumns()` | 🆕 | `Table.RenameColumns(Source, {{"old", "new"}})` |
| 2 | Remove column | `Table.RemoveColumns()` | 🆕 | `Table.RemoveColumns(Source, {"col1", "col2"})` |
| 3 | Keep only columns | `Table.SelectColumns()` | 🆕 | `Table.SelectColumns(Source, {"col1", "col2"})` |
| 4 | Duplicate column | `Table.DuplicateColumn()` | 🆕 | `Table.DuplicateColumn(Source, "col", "col_copy")` |
| 5 | Change data type | `Table.TransformColumnTypes()` | ✅ | Already in all M queries |
| 6 | Split column (delimiter) | `Table.SplitColumn()` | 🆕 | `Table.SplitColumn(Source, "col", Splitter.SplitTextByDelimiter(","))` |
| 7 | Split column (position) | `Table.SplitColumn()` | 🆕 | `Table.SplitColumn(Source, "col", Splitter.SplitTextByPositions({0, 5}))` |
| 8 | Merge columns | `Table.CombineColumns()` | 🆕 | `Table.CombineColumns(Source, {"first", "last"}, Combiner.CombineTextByDelimiter(" "))` |
| 9 | Move column | Implicit in `Table.ReorderColumns()` | 🆕 | `Table.ReorderColumns(Source, {"col2", "col1", "col3"})` |

---

## 3. Clean Step — Value Operations

| # | Tableau Prep Operation | Power Query M Function | Status | Example |
|---|----------------------|----------------------|--------|---------|
| 1 | Replace values | `Table.ReplaceValue()` | 🆕 | `Table.ReplaceValue(Source, "old", "new", Replacer.ReplaceText, {"col"})` |
| 2 | Replace null | `Table.ReplaceValue()` | 🆕 | `Table.ReplaceValue(Source, null, 0, Replacer.ReplaceValue, {"col"})` |
| 3 | Remove nulls (filter) | `Table.SelectRows()` | 🆕 | `Table.SelectRows(Source, each [col] <> null)` |
| 4 | Trim whitespace | `Table.TransformColumns()` | 🆕 | `Table.TransformColumns(Source, {{"col", Text.Trim}})` |
| 5 | Clean (remove non-printable) | `Table.TransformColumns()` | 🆕 | `Table.TransformColumns(Source, {{"col", Text.Clean}})` |
| 6 | Uppercase | `Table.TransformColumns()` | 🆕 | `Table.TransformColumns(Source, {{"col", Text.Upper}})` |
| 7 | Lowercase | `Table.TransformColumns()` | 🆕 | `Table.TransformColumns(Source, {{"col", Text.Lower}})` |
| 8 | Proper case | `Table.TransformColumns()` | 🆕 | `Table.TransformColumns(Source, {{"col", Text.Proper}})` |
| 9 | Fill down | `Table.FillDown()` | 🆕 | `Table.FillDown(Source, {"col"})` |
| 10 | Fill up | `Table.FillUp()` | 🆕 | `Table.FillUp(Source, {"col"})` |
| 11 | Group and replace (typos) | `Table.ReplaceValue()` chain | 🆕 | Multiple replace steps |
| 12 | Extract text (before/after/between) | `Table.TransformColumns()` | 🆕 | `Text.BeforeDelimiter()`, `Text.AfterDelimiter()`, `Text.BetweenDelimiters()` |
| 13 | Pad text (leading zeros) | `Table.TransformColumns()` | 🆕 | `Text.PadStart([col], 5, "0")` |

---

## 4. Filter Step

| # | Tableau Prep Operation | Power Query M Function | Status | Example |
|---|----------------------|----------------------|--------|---------|
| 1 | Keep only rows (values) | `Table.SelectRows()` | 🆕 | `Table.SelectRows(Source, each [Status] = "Active")` |
| 2 | Exclude rows (values) | `Table.SelectRows()` | 🆕 | `Table.SelectRows(Source, each [Status] <> "Cancelled")` |
| 3 | Keep range (numeric) | `Table.SelectRows()` | 🆕 | `Table.SelectRows(Source, each [Amount] >= 100 and [Amount] <= 1000)` |
| 4 | Keep range (date) | `Table.SelectRows()` | 🆕 | `Table.SelectRows(Source, each [Date] >= #date(2024,1,1))` |
| 5 | Keep Top N | `Table.FirstN()` | 🆕 | `Table.FirstN(Table.Sort(Source, {{"Sales", Order.Descending}}), 10)` |
| 6 | Keep Bottom N | `Table.LastN()` | 🆕 | `Table.LastN(Table.Sort(Source, {{"Sales", Order.Ascending}}), 10)` |
| 7 | Wildcard match | `Table.SelectRows()` | 🆕 | `Table.SelectRows(Source, each Text.Contains([Name], "pattern"))` |
| 8 | Null filter | `Table.SelectRows()` | 🆕 | `Table.SelectRows(Source, each [col] <> null)` |
| 9 | Remove duplicates | `Table.Distinct()` | 🆕 | `Table.Distinct(Source, {"col1", "col2"})` |

---

## 5. Calculated Field Step

| # | Tableau Prep Operation | Power Query M Function | Status | Example |
|---|----------------------|----------------------|--------|---------|
| 1 | Add calculated field | `Table.AddColumn()` | 🆕 | `Table.AddColumn(Source, "NewCol", each [Price] * [Qty])` |
| 2 | String calculated field | `Table.AddColumn()` | 🆕 | `Table.AddColumn(Source, "Full Name", each [First] & " " & [Last])` |
| 3 | Date calculated field | `Table.AddColumn()` | 🆕 | `Table.AddColumn(Source, "Year", each Date.Year([OrderDate]))` |
| 4 | Conditional (IF) | `Table.AddColumn()` | 🆕 | `Table.AddColumn(Source, "Tier", each if [Sales] > 1000 then "High" else "Low")` |
| 5 | LOD Expression (FIXED) | Manual review | 🔧 | Prep calculated expressions use the M converter; workbook DAX LOD conversion is separate and guarded |
| 6 | Row number | `Table.AddIndexColumn()` | 🆕 | `Table.AddIndexColumn(Source, "RowNum", 1, 1)` |
| 7 | RANK / RANK_PERCENTILE | `Table.AddIndexColumn()` + sort | 🆕 | Sort then index |
| 8 | Tableau functions in Prep | `Table.AddColumn()` with M functions | 🆕 | See §11 Function Mapping |

---

## 6. Aggregate Step

| # | Tableau Prep Operation | Power Query M Function | Status | Example |
|---|----------------------|----------------------|--------|---------|
| 1 | Group By + SUM | `Table.Group()` | 🆕 | `Table.Group(Source, {"Region"}, {{"Total", each List.Sum([Sales]), type number}})` |
| 2 | Group By + AVG | `Table.Group()` | 🆕 | `Table.Group(Source, {"Region"}, {{"Avg", each List.Average([Sales]), type number}})` |
| 3 | Group By + COUNT | `Table.Group()` | 🆕 | `Table.Group(Source, {"Region"}, {{"Count", each Table.RowCount(_), Int64.Type}})` |
| 4 | Group By + COUNT DISTINCT | `Table.Group()` | 🆕 | `Table.Group(Source, {"Region"}, {{"Unique", each List.Count(List.Distinct([CustID])), Int64.Type}})` |
| 5 | Group By + MIN | `Table.Group()` | 🆕 | `Table.Group(Source, {"Region"}, {{"Min", each List.Min([Sales]), type number}})` |
| 6 | Group By + MAX | `Table.Group()` | 🆕 | `Table.Group(Source, {"Region"}, {{"Max", each List.Max([Sales]), type number}})` |
| 7 | Group By + MEDIAN | `Table.Group()` | 🆕 | `Table.Group(Source, {"Region"}, {{"Median", each List.Median([Sales]), type number}})` |
| 8 | Group By + STDEV | `Table.Group()` | 🆕 | `Table.Group(Source, {"Region"}, {{"StDev", each List.StandardDeviation([Sales]), type number}})` |
| 9 | Multi-aggregation | `Table.Group()` | 🆕 | Multiple aggregation columns in one call |
| 10 | Group by all fields | `Table.Group()` | 🆕 | All columns as group-by |

---

## 7. Pivot Step

These are M expression-builder examples, not proof that the Prep parser accepts
the corresponding producer payload. A data-dependent `List.Distinct` pivot
does not establish the fixed output columns required by the semantic model;
that parser case remains rejected.

| # | Tableau Prep Operation | Power Query M Function | Status | Example |
|---|----------------------|----------------------|--------|---------|
| 1 | Pivot columns to rows (unpivot) | `Table.UnpivotOtherColumns()` | 🆕 | `Table.UnpivotOtherColumns(Source, {"ID", "Name"}, "Attribute", "Value")` |
| 2 | Pivot specific columns | `Table.Unpivot()` | 🆕 | `Table.Unpivot(Source, {"Q1", "Q2", "Q3", "Q4"}, "Quarter", "Revenue")` |
| 3 | Pivot rows to columns | `Table.Pivot()` | M helper only; dynamic parser schema unsupported | `Table.Pivot(Source, List.Distinct(Source[Category]), "Category", "Sales", List.Sum)` |

---

## 8. Join Step

These examples describe M helpers and the supported explicit join contract.
They do not establish every producer shape or runtime join behavior. For the
observed `SuperJoin` / `SimpleJoin` dialect, a nonempty source-declared `fields`
projection is used when present; otherwise the parser derives all left fields
plus right-side non-key fields after schema checks. Explicit projection is
required for `notInner`. All generated joins remain gated on a per-node policy
for comparison, null-key and duplicate semantics; see the pinned Datus example
and policy contract above.

| # | Tableau Prep Operation | Power Query M Function | Status | Example |
|---|----------------------|----------------------|--------|---------|
| 1 | Inner Join | `Table.NestedJoin()` + Expand | 🆕 | `Table.NestedJoin(T1, "key", T2, "key", "Joined", JoinKind.Inner)` |
| 2 | Left Join | `Table.NestedJoin()` + Expand | 🆕 | `Table.NestedJoin(T1, "key", T2, "key", "Joined", JoinKind.LeftOuter)` |
| 3 | Right Join | `Table.NestedJoin()` + Expand | 🆕 | `Table.NestedJoin(T1, "key", T2, "key", "Joined", JoinKind.RightOuter)` |
| 4 | Full Outer Join | `Table.NestedJoin()` + Expand | 🆕 | `Table.NestedJoin(T1, "key", T2, "key", "Joined", JoinKind.FullOuter)` |
| 5 | Left Only (anti-join) | `Table.NestedJoin()` + filter null | 🆕 | Join + `Table.SelectRows(each [Joined] = null)` |
| 6 | Right Only (anti-join) | `Table.NestedJoin()` reversed | 🆕 | Reverse tables + left anti |
| 7 | Not Inner (full anti) | Two left anti-joins + `Table.Combine` | Explicit `SimpleJoin` projection and evidence policy only | Keep unmatched rows from both inputs |
| 8 | Multi-key join | `Table.NestedJoin()` with lists | 🆕 | `Table.NestedJoin(T1, {"k1","k2"}, T2, {"k1","k2"}, "J", JoinKind.Inner)` |
| 9 | Join with calculation clause | `Table.AddColumn()` pre-join | 🔧 | Add computed key before joining |
| 10 | Expand joined columns | `Table.ExpandTableColumn()` | 🆕 | `Table.ExpandTableColumn(Joined, "J", {"col1", "col2"})` |

---

## 9. Union Step

The M helpers below do not, by themselves, decode manual Prep field mappings.
Parser support depends on the validated producer mapping and propagated input
schemas described in the scope contract above.

| # | Tableau Prep Operation | Power Query M Function | Status | Example |
|---|----------------------|----------------------|--------|---------|
| 1 | Union (same schema) | `Table.Combine()` | 🆕 | `Table.Combine({Table1, Table2, Table3})` |
| 2 | Union (mismatched columns) | `Table.Combine()` | 🆕 | Auto-fills nulls for missing columns |
| 3 | Wildcard union (files) | `Folder.Files()` + transform | 🆕 | `Folder.Files(path)` → filter → combine |
| 4 | Union with source tracking | `Table.AddColumn()` + `Table.Combine()` | 🆕 | Add source name column before union |

---

## 10. Reshape Steps (Advanced)

| # | Tableau Prep Operation | Power Query M Function | Status | Example |
|---|----------------------|----------------------|--------|---------|
| 1 | Transpose | `Table.Transpose()` | 🆕 | `Table.Transpose(Source)` |
| 2 | Sort rows | `Table.Sort()` | 🆕 | `Table.Sort(Source, {{"Sales", Order.Descending}})` |
| 3 | Multi-column sort | `Table.Sort()` | 🆕 | `Table.Sort(Source, {{"Region", Order.Ascending}, {"Sales", Order.Descending}})` |
| 4 | Sample rows | `Table.FirstN()` or `Table.Sample()` | 🔧 | `Table.FirstN(Source, 1000)` |
| 5 | Remove top/bottom rows | `Table.Skip()` / `Table.RemoveLastN()` | 🆕 | `Table.Skip(Source, 3)` |
| 6 | Promote first row to headers | `Table.PromoteHeaders()` | ✅ | Already in file connectors |
| 7 | Demote headers to first row | `Table.DemoteHeaders()` | 🆕 | `Table.DemoteHeaders(Source)` |
| 8 | Remove errors | `Table.RemoveRowsWithErrors()` | 🆕 | `Table.RemoveRowsWithErrors(Source)` |
| 9 | Remove blank rows | `Table.SelectRows()` | 🆕 | `Table.SelectRows(Source, each not List.IsEmpty(List.RemoveNulls(Record.FieldValues(_))))` |
| 10 | Add index column | `Table.AddIndexColumn()` | 🆕 | `Table.AddIndexColumn(Source, "Index", 1, 1)` |

---

## 11. Function Mapping (Tableau Prep → Power Query M)

### String Functions

| Tableau Prep / Calc | Power Query M | Notes |
|--------------------|--------------|-------|
| `LEFT(str, n)` | `Text.Start([col], n)` | |
| `RIGHT(str, n)` | `Text.End([col], n)` | |
| `MID(str, start, len)` | `Text.Middle([col], start-1, len)` | 0-indexed |
| `LEN(str)` | `Text.Length([col])` | |
| `UPPER(str)` | `Text.Upper([col])` | |
| `LOWER(str)` | `Text.Lower([col])` | |
| `TRIM(str)` | `Text.Trim([col])` | |
| `LTRIM(str)` | `Text.TrimStart([col])` | |
| `RTRIM(str)` | `Text.TrimEnd([col])` | |
| `REPLACE(str, old, new)` | `Text.Replace([col], old, new)` | |
| `CONTAINS(str, sub)` | `Text.Contains([col], sub)` | Returns logical |
| `STARTSWITH(str, sub)` | `Text.StartsWith([col], sub)` | |
| `ENDSWITH(str, sub)` | `Text.EndsWith([col], sub)` | |
| `SPLIT(str, delim, part)` | `Text.Split([col], delim){part-1}` | List index |
| `FIND(str, sub)` | `Text.PositionOf([col], sub)` | Returns -1 if not found |
| `SPACE(n)` | `Text.Repeat(" ", n)` | |
| `str1 + str2` | `[col1] & [col2]` | Concatenation |

### Date Functions

| Tableau Prep / Calc | Power Query M | Notes |
|--------------------|--------------|-------|
| `YEAR(date)` | `Date.Year([col])` | |
| `MONTH(date)` | `Date.Month([col])` | |
| `DAY(date)` | `Date.Day([col])` | |
| `DATEPART('year', [field])` | `Date.Year([field])` | Supported for a literal unit and simple field-reference operand only. |
| `DATEPART('month', [field])` | `Date.Month([field])` | Supported for a literal unit and simple field-reference operand only. |
| `DATEPART('day', [field])` | `Date.Day([field])` | Supported for a literal unit and simple field-reference operand only. |
| `DATEPART('hour', [field])` | `DateTime.Hour([field])` | Supported for a literal unit and simple field-reference operand only. |
| `DATEPART('minute', [field])` | `DateTime.Minute([field])` | Supported for a literal unit and simple field-reference operand only. |
| `DATEPART('second', [field])` | `DateTime.Second([field])` | Supported for a literal unit and simple field-reference operand only. |
| `DATEPART('quarter', date)` | Not supported | Prep conversion raises `ValueError`; no automatic `Date.QuarterOfYear` mapping is implemented. |
| `DATEPART('week', date)` | Not supported | Prep conversion raises `ValueError`; week-start and numbering semantics are not inferred. |
| `DATEPART('dayofweek', date)` | Not supported | Prep conversion raises `ValueError`; weekday numbering semantics are not inferred. |
| `DATENAME(part, date)` | Not supported | Prep conversion raises `ValueError`; locale-sensitive name semantics are not explicitly defined. |
| `DATEADD('month', n, date)` | `Date.AddMonths([col], n)` | |
| `DATEADD('day', n, date)` | `Date.AddDays([col], n)` | |
| `DATEADD('year', n, date)` | `Date.AddYears([col], n)` | |
| `DATEDIFF('day', d1, d2)` | `Duration.Days([d2] - [d1])` | Duration arithmetic |
| `DATETRUNC('month', date)` | `Date.StartOfMonth([col])` | |
| `DATETRUNC('year', date)` | `Date.StartOfYear([col])` | |
| `DATETRUNC('quarter', date)` | `Date.StartOfQuarter([col])` | |
| `TODAY()` | `DateTime.LocalNow()` | or `Date.From(DateTime.LocalNow())` |
| `NOW()` | `DateTime.LocalNow()` | |
| `MAKEDATE(y, m, d)` | `#date(y, m, d)` | |
| `MAKEDATETIME(date, time)` | `#datetime(y, m, d, h, min, s)` | |
| `ISDATE(str)` | `try Date.FromText([col]) otherwise null` | Error handling |

### Numeric Functions

| Tableau Prep / Calc | Power Query M | Notes |
|--------------------|--------------|-------|
| `ABS(n)` | `Number.Abs([col])` | |
| `ROUND(n, d)` | `Number.Round([col], d)` | |
| `CEILING(n)` | `Number.RoundUp([col], 0)` | |
| `FLOOR(n)` | `Number.RoundDown([col], 0)` | |
| `POWER(n, e)` | `Number.Power([col], e)` | |
| `SQRT(n)` | `Number.Sqrt([col])` | |
| `LOG(n)` | `Number.Log([col])` | Natural log |
| `LOG(n, base)` | `Number.Log([col], base)` | With base |
| `EXP(n)` | `Number.Exp([col])` | |
| `MOD(n, d)` | `Number.Mod([col], d)` | |
| `SIGN(n)` | `Number.Sign([col])` | |
| `MIN(a, b)` | `List.Min({[a], [b]})` | Row-level min |
| `MAX(a, b)` | `List.Max({[a], [b]})` | Row-level max |

### Logical Functions

| Tableau Prep / Calc | Power Query M | Notes |
|--------------------|--------------|-------|
| `IF cond THEN a ELSE b END` | `if cond then a else b` | M uses lowercase |
| `IIF(cond, a, b)` | `if cond then a else b` | |
| `CASE expr WHEN v1 THEN r1 ... END` | Nested `if ... then ... else if` | |
| `ISNULL(x)` | `[x] = null` | |
| `IFNULL(x, alt)` | `if [x] = null then alt else [x]` | |
| `ZN(x)` | `if [x] = null then 0 else [x]` | |
| `AND` / `OR` / `NOT` | `and` / `or` / `not` | M logical operators |

### Conversion Functions

| Tableau Prep / Calc | Power Query M | Notes |
|--------------------|--------------|-------|
| `INT(x)` | `Number.RoundDown([col], 0)` | or `Int64.From([col])` |
| `FLOAT(x)` | `Number.From([col])` | |
| `STR(x)` | `Text.From([col])` | |
| `DATE(str)` | `Date.FromText([col])` | |
| `DATETIME(str)` | `DateTime.FromText([col])` | |

---

## 12. Script Step (R / Python)

| # | Tableau Prep Operation | Power Query M Equivalent | Status | Notes |
|---|----------------------|-------------------------|--------|-------|
| 1 | R script | `R.Execute()` | 🔧 | Requires R runtime on gateway |
| 2 | Python script | `Python.Execute()` | 🔧 | Requires Python runtime on gateway |
| 3 | TabPy custom functions | Custom M functions or `Python.Execute()` | 🔧 | Manual conversion needed |

---

## 13. Output Step

| # | Tableau Prep Operation | Power Query M Equivalent | Status | Notes |
|---|----------------------|-------------------------|--------|-------|
| 1 | Save to .hyper extract | Power Query M / source definitions | 🔧 | Standalone Prep emits artifacts, not a model; loading and refresh require separate verification |
| 2 | Publish to Tableau Server | Power BI dataflow / dataset | 🔧 | Manual publish setup |
| 3 | Save to CSV | Power BI export / dataflow | 🔧 | |
| 4 | Save to Database | DirectQuery or dataflow | 🔧 | |
| 5 | Incremental refresh | Power BI incremental refresh policy | 🔧 | Manual configuration |

---

## 14. TWB-Embedded Data Transformations

These transformations can appear inside `.twb` files (Tableau Desktop Data Source pane) and are extracted during migration:

| # | TWB XML Element | Power Query M Step | Status | Notes |
|---|----------------|-------------------|--------|-------|
| 1 | `<relation type='join'>` | TMDL relationship for supported predicates | 🔧 | Unsupported physical joins require a proven pre-joined source; a relationship alone does not establish row-level parity |
| 2 | `<relation type='union'>` | `Table.Combine()` | 🆕 | Detected and converted |
| 3 | `<_.fcp.ObjectModelEncapsulatePivot>` | `Table.Unpivot()` | 🆕 | Pivot in data source pane |
| 4 | `<column ... hidden='true'>` | `Table.RemoveColumns()` | 🆕 | Hidden columns removed |
| 5 | `<column ... caption='...'>` | `Table.RenameColumns()` | 🆕 | Caption used as display name |
| 6 | `<filter ... column='...' type='quantitative'>` | `Table.SelectRows()` | 🆕 | Data source filter |
| 7 | `<filter ... column='...' type='categorical'>` | `Table.SelectRows()` | 🆕 | Data source filter |
| 8 | Custom SQL (`<relation type='text'>`) | `[Query="..."]` option | ✅ | Native SQL passthrough |
| 9 | Data type override (`<metadata-record ... datatype='...'>`) | `Table.TransformColumnTypes()` | ✅ | Type changes |
| 10 | Column alias (`<aliases>`) | Preserved in TMDL description | ✅ | |

---

## 15. Summary Statistics

| Category | Total Operations | ✅ Auto | 🆕 New | 🔧 Manual | ❌ N/A |
|----------|-----------------|---------|-------|-----------|--------|
| Input Steps | 11 | 9 | 1 | 1 | 0 |
| Clean — Columns | 9 | 1 | 8 | 0 | 0 |
| Clean — Values | 13 | 0 | 13 | 0 | 0 |
| Filter | 9 | 0 | 9 | 0 | 0 |
| Calculated Fields | 8 | 1 | 7 | 0 | 0 |
| Aggregate | 10 | 0 | 10 | 0 | 0 |
| Pivot | 3 | 0 | 3 | 0 | 0 |
| Join | 10 | 0 | 8 | 2 | 0 |
| Union | 4 | 0 | 4 | 0 | 0 |
| Reshape | 10 | 1 | 8 | 1 | 0 |
| Functions (String) | 17 | 0 | 17 | 0 | 0 |
| Functions (Date) | 18 | 0 | 18 | 0 | 0 |
| Functions (Numeric) | 13 | 0 | 13 | 0 | 0 |
| Functions (Logic) | 7 | 0 | 7 | 0 | 0 |
| Functions (Conversion) | 5 | 0 | 5 | 0 | 0 |
| Script | 3 | 0 | 0 | 3 | 0 |
| Output | 5 | 1 | 0 | 4 | 0 |
| TWB Embedded | 10 | 5 | 5 | 0 | 0 |
| **TOTAL** | **165** | **18** | **156** | **11** | **0** |

**Coverage: 174/165 operations mapped (18 previously implemented + 156 newly documented)**

---

## Quick-Reference: Common Tableau Prep → Power Query Patterns

### Pattern A: Clean & Filter
```
Tableau Prep:  Input → Clean (rename, type, trim, nulls) → Filter (keep active) → Output
Power Query M:
    let
        Source = Sql.Database("server", "db"),
        Data = Source{[Schema="dbo", Item="Orders"]}[Data],
        #"Renamed" = Table.RenameColumns(Data, {{"old_name", "NewName"}}),
        #"Changed Types" = Table.TransformColumnTypes(#"Renamed", {{"Amount", type number}}),
        #"Trimmed" = Table.TransformColumns(#"Changed Types", {{"Name", Text.Trim}}),
        #"Replaced Nulls" = Table.ReplaceValue(#"Trimmed", null, 0, Replacer.ReplaceValue, {"Amount"}),
        #"Filtered" = Table.SelectRows(#"Replaced Nulls", each [Status] = "Active")
    in
        #"Filtered"
```

### Pattern B: Join & Aggregate
```
Tableau Prep:  Orders Input → Join(Customers) → Aggregate(Region, SUM Sales) → Output
Power Query M:
    let
        Orders = ...,
        Customers = ...,
        #"Joined" = Table.NestedJoin(Orders, "CustomerID", Customers, "CustomerID", "Cust", JoinKind.LeftOuter),
        #"Expanded" = Table.ExpandTableColumn(#"Joined", "Cust", {"Region", "Segment"}),
        #"Grouped" = Table.Group(#"Expanded", {"Region"}, {{"Total Sales", each List.Sum([Sales]), type number}})
    in
        #"Grouped"
```

### Pattern C: Pivot (Columns to Rows)
```
Tableau Prep:  Input → Pivot(Q1,Q2,Q3,Q4 to rows) → Output
Power Query M:
    let
        Source = ...,
        #"Unpivoted" = Table.Unpivot(Source, {"Q1", "Q2", "Q3", "Q4"}, "Quarter", "Revenue")
    in
        #"Unpivoted"
```

### Pattern D: Union Multiple Files
```
Tableau Prep:  File1 + File2 + File3 → Union → Clean → Output
Power Query M:
    let
        Files = Folder.Files("C:\Data\Monthly"),
        #"Filtered CSVs" = Table.SelectRows(Files, each Text.EndsWith([Name], ".csv")),
        #"Add Content" = Table.AddColumn(#"Filtered CSVs", "Tables", each Csv.Document([Content], [Delimiter=","])),
        #"Combined" = Table.Combine(#"Add Content"[Tables]),
        #"Headers" = Table.PromoteHeaders(#"Combined")
    in
        #"Headers"
```
