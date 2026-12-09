/* Local browser client. No token or folder path is persisted in browser storage. */
"use strict";

(() => {
  const $ = (id) => document.getElementById(id);
  const { t, init } = window.localI18n;
  const actions = new Set(["migration", "probe", "compare"]);
  const activeStatuses = new Set(["queued", "running"]);
  const terminalStatuses = new Set(["not_run", "succeeded", "failed", "cancelled"]);
  const state = {
    token: null, connected: false, jobs: [], selectedId: null,
    submitting: false, picking: false, folderPickerOpen: false, uncertain: false,
    refreshPromise: null, timer: null,
    pendingNative: null, lastAnnouncement: "",
    connectionLabel: "connecting", pollingLabel: "connecting",
    networkMessage: null, actionMessage: null, actionError: false, validationAction: null
  };
  const form = $("job-form");
  const dialog = $("native-dialog");
  let renderedArtifacts = "";
  let followedJob = null;

  class ApiError extends Error {
    constructor(describe, status = 0, code = null) {
      super();
      this.describe = describe;
      this.status = status;
      this.code = code;
    }

    get message() {
      return this.describe();
    }
  }

  function showMessage(message, error = false) {
    state.actionMessage = message;
    state.actionError = error;
    renderNotices();
  }

  function connection(ok, message = null) {
    state.connected = ok;
    state.connectionLabel = ok ? "connected" : "disconnected";
    $("connection-status").dataset.state = state.connectionLabel;
    state.networkMessage = message;
    renderNotices();
    updateControls();
  }

  function renderNotices() {
    $("connection-status").textContent = t(state.connectionLabel);
    $("polling-status").textContent = t(state.pollingLabel);
    for (const [id, describe] of [
      ["network-error", state.networkMessage], ["action-message", state.actionMessage]
    ]) {
      $(id).textContent = describe ? describe() : "";
      $(id).hidden = !describe;
    }
    $("action-message").classList.toggle("notice-error", state.actionError);
  }

  // All calls are same-origin. Polling and submission explicitly await each other.
  async function api(path, options = {}, timeoutMs = 20000) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(path, {
        ...options, credentials: "same-origin", cache: "no-store",
        signal: controller.signal,
        headers: { Accept: "application/json", ...(options.headers || {}) }
      });
      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        throw new ApiError(
          () => t("nonJson", { code: response.status }),
          response.status
        );
      }
      if (!response.ok) {
        const detail = data && typeof data.error === "string" ? data.error :
          data && typeof data.message === "string" ? data.message : response.statusText;
        throw new ApiError(() => `HTTP ${response.status} — ${detail || t("refused")}`,
          response.status, data?.code);
      }
      return data;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error.name === "AbortError") {
        throw new ApiError(() => t("apiTimeout"));
      }
      throw new ApiError(() => t("networkError", { detail: error.message || t("networkDetail") }));
    } finally {
      clearTimeout(timeout);
    }
  }

  function normalizeStatus(value) {
    const raw = String(value || "unknown").toLowerCase();
    const aliases = {
      success: "succeeded", completed: "succeeded", done: "succeeded",
      error: "failed", skipped: "not_run", not_started: "not_run",
      canceled: "cancelled", pending: "queued"
    };
    return Object.hasOwn(aliases, raw) ? aliases[raw] : raw;
  }

  function statusText(status) {
    return status === "completedWithWarnings" || activeStatuses.has(status) || terminalStatuses.has(status) ?
      t(status) : t("unknownStatus", { status });
  }

  function batchIncomplete(job) {
    return job?.status === "failed" && job.action === "migration" && !job.log_error &&
      job.exit_code === 7 && job.error === "Command exited with status 7";
  }

  function warningCounts(job) {
    if (!batchIncomplete(job)) return null;
    // Use this run's CLI footer, not artifacts that may be left over from another run.
    const start = job.logs.findLastIndex((line) => line.trim() === "BATCH MIGRATION SUMMARY");
    if (start === -1) return null;
    const footer = job.logs.slice(start + 1, start + 10).join("\n");
    const counts = /^=+\n\n  Total items: +(\d+)\n(?:  Workbooks: +\d+\n)?(?:  Prep flows: +\d+\n)?  Succeeded: +(\d+)\n  Partial: +(\d+)\n  Failed: +(\d+)\n  Duration: +[^\n]+/.exec(footer);
    if (!counts) return null;
    const [total, complete, partial, failed] = counts.slice(1).map(Number);
    if (![total, complete, partial, failed].every(Number.isSafeInteger) ||
        complete + partial + failed !== total || !complete || !partial || failed !== 0) return null;
    return { complete, partial, failed };
  }

  function displayStatus(job) {
    return job?.warningCounts ? "completedWithWarnings" : job?.status ?? "not_run";
  }

  function jobLabel(action) {
    return actions.has(action) ? t(action) : String(action || t("job"));
  }

  function normalizeJob(job) {
    if (!job || typeof job !== "object" || job.id == null) {
      throw new ApiError(() => t("invalidJob"));
    }
    const normalized = {
      ...job, id: String(job.id), status: normalizeStatus(job.status),
      logs: Array.isArray(job.logs) ? job.logs.filter((line) => typeof line === "string") : [],
      artifacts: Array.isArray(job.artifacts) ? job.artifacts : []
    };
    normalized.warningCounts = warningCounts(normalized);
    return normalized;
  }

  function jobTime(job) {
    if (!job.created_at) return 0;
    const timestamp = Date.parse(job.created_at);
    return Number.isNaN(timestamp) ? 0 : timestamp;
  }

  function sortedJobs(jobs) {
    // Prefer timestamps, otherwise preserve the server's list order.
    return jobs.slice().sort((a, b) => jobTime(b) - jobTime(a));
  }

  function isActive(job) {
    // An unfamiliar server status must not accidentally enable another launch.
    return activeStatuses.has(job.status) || !terminalStatuses.has(job.status);
  }

  function updateControls() {
    const active = state.jobs.some(isActive);
    const disabled = !state.connected || active || state.submitting || state.picking ||
      state.folderPickerOpen || state.uncertain;
    document.querySelectorAll(".job-action, .folder-browse").forEach((button) => {
      button.disabled = disabled;
    });
    $("reconnect").disabled = state.submitting || Boolean(state.refreshPromise);
    $("native-confirm").disabled = disabled;
    $("run-activity").hidden = !state.connected || !activeStatuses.has($("run-overview").dataset.state);
    $("availability-hint").textContent = t(state.submitting ? "sending" :
      state.picking ? "pickingFolder" : state.uncertain ? "uncertain" :
        !state.connected ? "needsConnection" :
          state.folderPickerOpen ? "folderPickerOpen" : active ? "busy" : "ready");
    form.setAttribute("aria-busy", state.submitting || state.picking ? "true" : "false");
  }

  function schedulePoll() {
    clearTimeout(state.timer);
    if (document.hidden) return;
    state.timer = setTimeout(() => refresh(), 2000);
  }

  async function refresh() {
    if (state.refreshPromise) return state.refreshPromise;
    if (state.submitting || document.hidden) return;
    state.refreshPromise = (async () => {
      try {
        if (!state.token) {
          const session = await api("/api/session");
          if (!session || typeof session.token !== "string" || !session.token) {
            throw new ApiError(() => t("invalidSession"));
          }
          state.token = session.token;
        }
        const data = await api("/api/jobs");
        const jobs = Array.isArray(data) ? data : data && data.jobs;
        if (!Array.isArray(jobs)) {
          throw new ApiError(() => t("invalidJobs"));
        }
        state.jobs = sortedJobs(jobs.map(normalizeJob));
        state.folderPickerOpen = data.folder_picker_open === true;
        if (!state.selectedId || !state.jobs.some((job) => job.id === state.selectedId)) {
          state.selectedId = state.jobs.length ? state.jobs[0].id : null;
        }
        state.pollingLabel = "polling";
        connection(true);
        render();
      } catch (error) {
        if (error.status === 401 || error.status === 403) state.token = null;
        state.pollingLabel = "pollingFailed";
        connection(false, () => t("refreshRetry", { detail: error.message }));
      }
    })();
    updateControls();
    try {
      await state.refreshPromise;
    } finally {
      state.refreshPromise = null;
      updateControls();
      schedulePoll();
    }
  }

  function setBadge(node, status) {
    node.textContent = statusText(status);
    node.dataset.state = status;
  }

  function formatDate(value) {
    if (!value) return t("noDate");
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) :
      date.toLocaleString(window.localI18n.language, { dateStyle: "short", timeStyle: "short" });
  }

  function safeArtifactUrl(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value, window.location.href);
      // Never navigate to javascript:, data:, external hosts or credentialed URLs.
      if (!["http:", "https:"].includes(url.protocol) ||
          url.origin !== window.location.origin || url.username || url.password) return null;
      // A report must not be able to reach this page through window.opener.
      return url.href;
    } catch {
      return null;
    }
  }

  function renderArtifacts(job) {
    const list = $("artifact-list");
    const signature = JSON.stringify([job?.id, window.localI18n.language, job?.artifacts]);
    if (signature !== renderedArtifacts) {
      renderedArtifacts = signature;
      const focusedUrl = list.contains(document.activeElement) ? document.activeElement.href : null;
      const scroll = $("artifact-scroll");
      const scrollTop = scroll.scrollTop;
      renderArtifactLinks(job, list);
      scroll.hidden = !list.childElementCount;
      scroll.scrollTop = scrollTop;
      if (focusedUrl) {
        [...list.querySelectorAll("a")].find((link) => link.href === focusedUrl)?.focus({ preventScroll: true });
      }
    }
    $("artifact-limit").hidden = job?.artifacts_truncated !== true;
    const artifactError = typeof job?.artifact_error === "string" ? job.artifact_error : "";
    $("artifact-error").textContent = artifactError;
    $("artifact-error").hidden = !artifactError;
    const download = $("download-zip");
    download.hidden = !job || job.status !== "succeeded" || job.action !== "migration";
    if (!download.hidden) {
      download.href = `/api/download/${encodeURIComponent(job.id)}`;
    } else {
      download.removeAttribute("href");
    }
  }

  function renderArtifactLinks(job, list) {
    const items = document.createDocumentFragment();
    let count = 0;
    for (const artifact of job ? job.artifacts : []) {
      if (!artifact || typeof artifact !== "object") continue;
      const item = document.createElement("li");
      const name = typeof artifact.name === "string" ? artifact.name : t("resultFile");
      const url = safeArtifactUrl(artifact.url);
      if (url) {
        const link = document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = name;
        link.setAttribute("aria-label", t("newTab", { name }));
        item.append(link);
        count++;
      } else {
        const note = document.createElement("span");
        note.className = "hint";
        note.textContent = t("blockedLink", { name });
        item.append(note);
      }
      items.append(item);
    }
    list.replaceChildren(items);
    $("artifact-count").textContent = count.toLocaleString(window.localI18n.language);
    $("artifacts-empty").hidden = list.childElementCount > 0;
  }

  function renderHistory() {
    const list = $("job-history");
    const focusedId = list.contains(document.activeElement) ?
      document.activeElement.dataset.jobId : null;
    list.replaceChildren();
    $("history-empty").hidden = state.jobs.length > 0;
    const recent = state.jobs.slice(0, 6);
    const selected = state.jobs.find((job) => job.id === state.selectedId);
    if (selected && !recent.includes(selected)) recent.push(selected);
    for (const job of recent) {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "history-button";
      button.dataset.jobId = job.id;
      button.setAttribute("aria-pressed", job.id === state.selectedId ? "true" : "false");
      const label = document.createElement("span");
      label.className = "history-label";
      const title = document.createElement("span");
      title.textContent = jobLabel(job.action);
      const date = document.createElement("small");
      date.textContent = `${formatDate(job.created_at)} · #${job.id}`;
      label.append(title, date);
      const badge = document.createElement("span");
      badge.className = "badge";
      setBadge(badge, displayStatus(job));
      button.append(label, badge);
      button.addEventListener("click", () => {
        state.selectedId = job.id;
        render();
      });
      item.append(button);
      list.append(item);
      if (focusedId === job.id) button.focus({ preventScroll: true });
    }
  }

  function render() {
    const job = state.jobs.find((item) => item.id === state.selectedId);
    $("current-action").textContent = job ? jobLabel(job.action) : t("noJob");
    const status = job?.status ?? "not_run";
    const running = state.connected && activeStatuses.has(status);
    const display = displayStatus(job);
    $("run-overview").dataset.state = display;
    setBadge($("current-status"), display);
    const start = Date.parse(job?.started_at);
    const end = job?.finished_at ? Date.parse(job.finished_at) :
      status === "running" ? Date.now() : NaN;
    const seconds = Math.floor((end - start) / 1000);
    $("run-elapsed").textContent = Number.isFinite(seconds) && seconds >= 0 ?
      [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
        .map((part) => part.toLocaleString(window.localI18n.language, {
          minimumIntegerDigits: 2, useGrouping: false
        })).join(":") : "—";
    const active = state.jobs.find(isActive);
    let description = job ? t("jobDescription", { id: job.id, date: formatDate(job.created_at) }) :
      t("noJobDescription");
    if (job && job.status === "not_run") description += ` ${t("jobNotRun")}`;
    if (job && job.status === "running") description += ` ${t("jobRunning")}`;
    if (job && job.status === "succeeded") description += ` ${t("jobSucceeded")}`;
    if (active && (!job || active.id !== job.id)) {
      description += ` ${t("anotherJob", { id: active.id, status: statusText(active.status) })}`;
    }
    $("current-description").textContent = description;
    const error = job && job.error ? (typeof job.error === "string" ? job.error : JSON.stringify(job.error)) : "";
    const warning = job?.warningCounts;
    const incomplete = batchIncomplete(job);
    $("job-error-title").textContent = t(warning ? "completedWithWarnings" :
      incomplete ? "batchIncomplete" : "jobFailedTitle");
    $("job-error-help").textContent = t(warning ? "completedWithWarningsHelp" :
      incomplete ? "batchIncompleteHelp" : "jobFailedHelp");
    const counts = $("job-batch-counts");
    counts.hidden = !warning;
    counts.textContent = warning ? t("batchCounts", Object.fromEntries(
      Object.entries(warning).map(([key, value]) => [key, value.toLocaleString(window.localI18n.language)])
    )) : "";
    $("job-outcome").hidden = !error;
    $("job-outcome").classList.toggle("notice-error", !warning);
    $("job-outcome").classList.toggle("notice-warning", Boolean(warning));
    $("job-error").textContent = error;
    for (const action of ["probe", "compare"]) {
      const last = state.jobs.find((item) => item.action === action);
      setBadge($(`${action}-status`), last ? last.status : "not_run");
    }
    renderArtifacts(job);
    renderHistory();
    if ((job?.id ?? null) !== followedJob) {
      followedJob = job?.id ?? null;
      $("log-details").open = running;
    }
    const logs = job ? job.logs.slice(-500) : [];
    const logNode = $("job-logs");
    const nearBottom = logNode.scrollHeight - logNode.scrollTop - logNode.clientHeight < 50;
    const text = logs.length ? logs.join("\n") : t("noLog");
    if (logNode.textContent !== text) {
      logNode.textContent = text;
      if (nearBottom) logNode.scrollTop = logNode.scrollHeight;
    }
    $("log-count").textContent = `· ${t("lines", { count: logs.length.toLocaleString(window.localI18n.language) })}`;
    const announcement = job ? `${jobLabel(job.action)} #${job.id} · ${statusText(display)}` : t("noJob");
    if (announcement !== state.lastAnnouncement) {
      $("job-announcement").textContent = announcement;
      state.lastAnnouncement = announcement;
    }
    updateControls();
  }

  function fieldError(inputId, errorId, message) {
    const input = $(inputId);
    input.setAttribute("aria-invalid", message ? "true" : "false");
    $(errorId).textContent = message;
    $(errorId).hidden = !message;
    return message ? input : null;
  }

  function pathError(path, source) {
    if (/[\x00-\x1f]/.test(path)) return t("controlPath");
    if (path.startsWith('"') || path.endsWith('"') || path.startsWith("'") || path.endsWith("'")) {
      return t("unquotedPath");
    }
    const absolute = /^[A-Za-z]:[\\/]/.test(path) || /^\\\\[^\\]+\\[^\\]+/.test(path) || path.startsWith("/");
    if (!absolute) return t("absolutePath", { example: "C:\\Tableau\\Sources / /home/user/tableau" });
    if (source && /\.(twb|twbx)$/i.test(path.replace(/[\\/]+$/, ""))) {
      return t("sourceHelp");
    }
    return "";
  }

  function validateFields(action) {
    const source = $("source-dir").value.trim();
    const output = $("output-dir").value.trim();
    const firstSource = fieldError("source-dir", "source-error", pathError(source, true));
    const firstOutput = fieldError("output-dir", "output-error", pathError(output, false));
    const modelMode = $("model-mode").value;
    const migration = action === "migration";
    const firstModelMode = fieldError("model-mode", "model-mode-error",
      !migration || ["auto", "import"].includes(modelMode) ? "" : t("invalidMode"));
    const start = $("calendar-start").valueAsNumber;
    const end = $("calendar-end").valueAsNumber;
    const calendarInvalid = migration && (!Number.isInteger(start) || !Number.isInteger(end) ||
      start < 1 || end > 9999 || start > end);
    $("calendar-error").textContent = calendarInvalid ? t("invalidCalendar") : "";
    $("calendar-error").hidden = !calendarInvalid;
    for (const id of ["calendar-start", "calendar-end"]) {
      $(id).setAttribute("aria-invalid", calendarInvalid ? "true" : "false");
    }
    const invalid = firstSource || firstOutput || firstModelMode || (calendarInvalid ? $("calendar-start") : null);
    return { source, output, modelMode, start, end, invalid, calendarInvalid };
  }

  function readPayload(action) {
    state.validationAction = action;
    const { source, output, modelMode, start, end, invalid, calendarInvalid } = validateFields(action);
    if (invalid) {
      if (calendarInvalid) $("calendar-start").closest("details").open = true;
      invalid.focus();
      showMessage(() => t("invalidFields"), true);
      return null;
    }
    const payload = { action, source_dir: source, output_dir: output };
    if (action === "migration") {
      payload.opts = {
        model_mode: modelMode,
        output_format: $("output-format").value, culture: $("culture").value,
        calendar_start: start, calendar_end: end,
        quality_policy: $("quality-policy").value, resume: $("resume").checked
      };
    } else {
      payload.confirm_native = true;
      if (action === "compare") payload.opts = {
        all_pages: $("all-pages").checked,
        screen_comparison: $("screen-comparison").value
      };
    }
    return payload;
  }

  function canLaunch() {
    if (state.folderPickerOpen) {
      showMessage(() => t("folderPickerOpen"), true);
      return false;
    }
    if (!state.connected || state.submitting || state.picking || state.uncertain || state.jobs.some(isActive)) {
      showMessage(() => t("launchUnavailable"), true);
      return false;
    }
    return true;
  }

  function conflictMessage(error) {
    if (error.status !== 409) return null;
    if (error.code === "folder_picker_open") return () => t("folderPickerOpen");
    if (error.code === "job_active") return () => t("busy");
    if (error.code === "server_stopping") return () => t("needsConnection");
    return null;
  }

  async function pickFolder(field, title) {
    if (!canLaunch()) return;
    state.picking = true;
    updateControls();
    showMessage(() => t("pickingFolder"));
    try {
      // Give the server's two-minute dialog timeout time to return its response.
      const data = await api("/api/pick-folder", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Local-Token": state.token },
        body: JSON.stringify({ title: t(title) })
      }, 135000);
      if (!data || (data.path !== null && (typeof data.path !== "string" || !data.path))) {
        throw new ApiError(() => t("folderPickerFallback"), 503);
      }
      if (data.path !== null) {
        $(`${field}-dir`).value = data.path;
        if (state.validationAction) validateFields(state.validationAction);
      }
      showMessage(null);
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        state.token = null;
        connection(false, () => t("renewSession", { detail: error.message }));
      }
      const message = conflictMessage(error) ?? (() => error.code === "folder_picker_timeout" ?
        t("folderPickerTimeout") : error.status === 503 ? t("folderPickerFallback") : error.message);
      showMessage(message, true);
    } finally {
      state.picking = false;
      updateControls();
      $(`${field}-dir`).focus({ preventScroll: true });
      void refresh();
    }
  }

  async function submitJob(payload) {
    if (!canLaunch()) return;
    state.submitting = true;
    clearTimeout(state.timer);
    updateControls();
    showMessage(() => `${jobLabel(payload.action)} · ${t("sending")}`);
    try {
      // Let any already-started poll finish before posting; never overlap requests.
      if (state.refreshPromise) await state.refreshPromise;
      if (state.folderPickerOpen) {
        showMessage(() => t("folderPickerOpen"), true);
        return;
      }
      if (!state.connected || state.jobs.some(isActive) || !state.token) {
        showMessage(() => t("notSent"), true);
        return;
      }
      const data = await api("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Local-Token": state.token },
        body: JSON.stringify(payload)
      });
      // Both a direct job and { job: ... } are accepted.
      const job = normalizeJob(data && data.job ? data.job : data);
      state.jobs = sortedJobs([job, ...state.jobs.filter((item) => item.id !== job.id)]);
      state.selectedId = job.id;
      connection(true);
      showMessage(() => t("accepted", { action: jobLabel(payload.action) }));
      render();
      $("results").scrollIntoView({ behavior: "auto", block: "start" });
      $("results-title").setAttribute("tabindex", "-1");
      $("results-title").focus({ preventScroll: true });
    } catch (error) {
      if (error.status === 401 || error.status === 403) state.token = null;
      // A timeout or malformed successful response may still mean the task was created.
      // Never retry a POST automatically: require a list refresh and human acknowledgement.
      const uncertain = !error.status || (error.status >= 200 && error.status < 300) || error.status >= 500;
      if (uncertain) {
        state.uncertain = true;
        connection(false, () => t("uncertainNotice", { detail: error.message }));
      } else if (error.status === 401 || error.status === 403) {
        connection(false, () => t("renewSession", { detail: error.message }));
      }
      showMessage(conflictMessage(error) ?? (() =>
        `${jobLabel(payload.action)} · ${error.message}${uncertain ? ` ${t("avoidDuplicate")}` : ""}`), true);
    } finally {
      state.submitting = false;
      updateControls();
      await refresh();
    }
  }

  function requestNative(action) {
    if (!canLaunch()) return;
    const payload = readPayload(action);
    if (!payload) return;
    state.pendingNative = payload;
    $("confirm-action").textContent = jobLabel(action);
    $("confirm-source").textContent = payload.source_dir;
    $("confirm-output").textContent = payload.output_dir;
    $("confirm-options").textContent = action === "compare" ?
      `${t(payload.opts.all_pages ? "compareAllPages" : "defaultPages")} · ${t(payload.opts.screen_comparison === "local" ? "pixelDiff" : "manualReview")}` :
      t("defaultPages");
    dialog.returnValue = "cancel";
    dialog.showModal();
    $("native-cancel").focus();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!canLaunch()) return;
    const payload = readPayload("migration");
    if (payload) void submitJob(payload);
  });
  $("probe-button").addEventListener("click", () => requestNative("probe"));
  $("compare-button").addEventListener("click", () => requestNative("compare"));
  $("browse-source").addEventListener("click", () => void pickFolder("source", "browseSource"));
  $("browse-output").addEventListener("click", () => void pickFolder("output", "browseOutput"));
  dialog.addEventListener("close", () => {
    const payload = state.pendingNative;
    state.pendingNative = null;
    if (dialog.returnValue === "confirm" && payload) void submitJob(payload);
  });
  $("reconnect").addEventListener("click", async () => {
    // This acknowledges an ambiguous POST, but does not resubmit it.
    state.uncertain = false;
    state.token = null;
    showMessage(() => t("noResubmit"));
    clearTimeout(state.timer);
    await refresh();
  });
  document.addEventListener("visibilitychange", () => {
    clearTimeout(state.timer);
    if (document.hidden) {
      state.pollingLabel = "pollingPaused";
      renderNotices();
    } else {
      void refresh();
    }
  });
  window.addEventListener("pagehide", () => clearTimeout(state.timer));
  function renderLanguage() {
    renderNotices();
    if (state.validationAction) validateFields(state.validationAction);
    render();
  }
  init(renderLanguage);
  renderLanguage();
  if (!["http:", "https:"].includes(window.location.protocol)) {
    state.pollingLabel = "disconnected";
    connection(false, () => t("useServerAddress"));
  } else {
    void refresh();
  }
})();
