import { E as e, t } from "./client-Uq9jxPhg.js";
import { t as n } from "./maintenance-Bn1wLnaN.js";
import { t as r } from "./backup-R9AZAOnd.js";
import { t as i } from "./updates-olWQlUS6.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { t as a } from "./Badge-D7vacFbh.js";
import { t as o } from "./Button-BQPTR6UK.js";
import { t as te } from "./Modal-CfcKm0U8.js";
import { t as ne } from "./Skeleton-GS8NHLEh.js";
import { t as re } from "./EmptyState-DjfWh3kt.js";
import { t as ie } from "./PageHint-DkzkM1Sg.js";
import { t as s } from "./helpLinks-3xhEuW25.js";
import { n as c } from "./Icon-55iG1rR7.js";
import { Fragment as l, computed as u, createBlock as ae, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, inject as oe, normalizeClass as _, onBeforeUnmount as se, onMounted as ce, openBlock as v, reactive as y, ref as b, renderList as le, resolveComponent as ue, toDisplayString as x, unref as de, vModelRadio as fe, withCtx as S, withDirectives as pe } from "vue";
// src/pages/admin/TasksPage.vue?vue&type=script&setup=true&lang.ts
var me = { class: "admin-tasks" }, he = { class: "admin-tasks__head" }, ge = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-library-heading"
}, _e = { class: "admin-tasks__card" }, ve = { class: "admin-tasks__card-head" }, ye = { class: "admin-tasks__card-title" }, be = { class: "admin-tasks__desc" }, xe = { class: "admin-tasks__modes" }, Se = { class: "admin-tasks__mode" }, Ce = { class: "admin-tasks__mode" }, we = {
	key: 0,
	class: "admin-tasks__armed",
	role: "status"
}, Te = {
	key: 1,
	class: "admin-tasks__safe",
	role: "status"
}, Ee = { class: "admin-tasks__actions" }, De = { class: "admin-tasks__note" }, Oe = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-stats-heading"
}, ke = { class: "admin-tasks__card" }, Ae = { class: "admin-tasks__card-head" }, je = { class: "admin-tasks__card-title" }, Me = { class: "admin-tasks__desc" }, Ne = { class: "admin-tasks__actions" }, Pe = { class: "admin-tasks__card" }, Fe = { class: "admin-tasks__card-head" }, Ie = { class: "admin-tasks__card-title" }, Le = { class: "admin-tasks__desc" }, Re = { class: "admin-tasks__actions" }, ze = { class: "admin-tasks__card" }, Be = {
	key: 0,
	class: "admin-tasks__skel"
}, Ve = {
	key: 1,
	class: "admin-tasks__desc"
}, He = {
	key: 0,
	class: "admin-tasks__poll-failure",
	role: "alert"
}, Ue = {
	class: "admin-tasks__table",
	"aria-label": "Recent maintenance jobs"
}, We = { class: "admin-tasks__date" }, Ge = { class: "admin-tasks__date" }, Ke = { class: "admin-tasks__err" }, qe = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-backup-heading"
}, Je = { class: "admin-tasks__card" }, Ye = { class: "admin-tasks__card-head" }, Xe = { class: "admin-tasks__actions" }, Ze = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-reapers-heading"
}, Qe = { class: "admin-tasks__card" }, $e = { class: "admin-tasks__card-head" }, et = { class: "admin-tasks__card-title" }, tt = { class: "admin-tasks__desc" }, nt = { class: "admin-tasks__actions" }, rt = { class: "admin-tasks__card" }, it = { class: "admin-tasks__card-head" }, at = { class: "admin-tasks__card-title" }, ot = { class: "admin-tasks__desc" }, st = { class: "admin-tasks__actions" }, ct = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-plugins-heading"
}, lt = { class: "admin-tasks__note" }, ut = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-server-heading"
}, dt = { class: "admin-tasks__card" }, ft = { class: "admin-tasks__actions" }, pt = {
	key: 0,
	class: "admin-tasks__desc"
}, mt = { class: "admin-tasks__note" }, ht = 5e3, C = 3, gt = 1e4, w = /*#__PURE__*/ c(/* @__PURE__ */ g({
	__name: "TasksPage",
	props: { client: {} },
	setup(c) {
		let g = c, w = oe("apiBase", ""), _t = u(() => typeof w == "string" ? w : w?.value ?? ""), T = g.client ?? new t({ baseUrl: _t.value }), E = new n(T), vt = new r(T), yt = new i(T), D = ee(), O = [
			"dedupe-paths",
			"storage-snapshot",
			"cleanup-orphaned-stats",
			"reap-scan-jobs",
			"reap-transcode-jobs",
			"backup-create",
			"update-status"
		], k = y(Object.fromEntries(O.map((e) => [e, !1]))), A = y(Object.fromEntries(O.map((e) => [e, null])));
		function j(e, t) {
			A[e] = {
				tone: "success",
				text: t
			}, D.success(t);
		}
		function bt(e, t) {
			A[e] = {
				tone: "warning",
				text: t
			}, D.info(t);
		}
		function M(t, n, r) {
			let i = e(n, r);
			A[t] = {
				tone: "error",
				text: i
			}, D.error(i);
		}
		let xt = {
			"storage-snapshot": {
				mode: "queued",
				label: "Storage snapshot",
				description: "Recompute per-bucket storage usage. Walks the vault, so it runs on the queue.",
				destructive: !1
			},
			"reap-scan-jobs": {
				mode: "sync",
				label: "Reap stale scan jobs",
				description: "Fail library-scan rows stuck in \"running\". Minimum age is six hours.",
				destructive: !1
			},
			"reap-transcode-jobs": {
				mode: "sync",
				label: "Reap stale transcode jobs",
				description: "Fail transcode jobs whose worker went away.",
				destructive: !1
			},
			"cleanup-orphaned-stats": {
				mode: "sync",
				label: "Clean up orphaned stats",
				description: "Delete statistics rows whose media item no longer exists.",
				destructive: !0
			},
			"dedupe-paths": {
				mode: "queued",
				label: "Merge duplicate paths",
				description: "Find media rows that share a file path and merge them onto one row.",
				destructive: !0
			}
		}, N = b([]);
		function P(e) {
			return N.value.find((t) => t.task === e) ?? xt[e];
		}
		async function St() {
			try {
				N.value = await E.listTasks();
			} catch {
				N.value = [];
			}
		}
		let F = b([]), I = b(!0), L = b(null), R = null, z = 0, B = null;
		function V() {
			return F.value.some((e) => e.status === "queued" || e.status === "running");
		}
		function H() {
			R !== null && (clearInterval(R), R = null);
		}
		function U() {
			V() ? R === null && (R = setInterval(() => {
				W();
			}, ht)) : H();
		}
		async function W(t = !1) {
			L.value = null;
			try {
				F.value = await E.listJobs({ limit: 20 }), z = 0, G();
			} catch (n) {
				L.value = e(n, "Failed to load maintenance jobs."), t || (z += 1);
			} finally {
				I.value = !1, L.value === null ? U() : (H(), V() && z < C && Ct());
			}
		}
		function G() {
			B !== null && (clearTimeout(B), B = null);
		}
		function Ct() {
			B === null && (B = setTimeout(() => {
				B = null, W();
			}, gt));
		}
		function wt(e) {
			e && (F.value = [e, ...F.value.filter((t) => t.id !== e.id)], U());
		}
		function Tt(e, t) {
			let n = e.job?.id ?? "unknown";
			return e.created ? {
				fresh: !0,
				text: `${t}: queued a new run (job ${n}).`
			} : {
				fresh: !1,
				text: `${t}: already running — showing the existing job (${n}).`
			};
		}
		function K(e, t, n) {
			let r = Tt(t, n);
			wt(t.job), r.fresh ? j(e, r.text) : bt(e, r.text);
		}
		let q = b("preview"), J = b(!1), Y = u(() => q.value === "apply");
		async function Et() {
			k["dedupe-paths"] = !0;
			let e = Y.value;
			try {
				K("dedupe-paths", await E.dedupePaths({ apply: e }), e ? "Merge duplicate paths (APPLY)" : "Merge duplicate paths (dry run)");
			} catch (e) {
				M("dedupe-paths", e, "Failed to start the duplicate-path merge.");
			} finally {
				k["dedupe-paths"] = !1;
			}
		}
		function Dt() {
			Y.value ? J.value = !0 : Et();
		}
		function Ot() {
			J.value = !1, Et();
		}
		async function kt() {
			k["storage-snapshot"] = !0;
			try {
				K("storage-snapshot", await E.storageSnapshot(), "Storage snapshot");
			} catch (e) {
				M("storage-snapshot", e, "Failed to start the storage snapshot.");
			} finally {
				k["storage-snapshot"] = !1;
			}
		}
		let X = b(!1);
		async function At() {
			X.value = !1, k["cleanup-orphaned-stats"] = !0;
			try {
				let { data: e } = await E.cleanupOrphanedStats(), t = e.truncated ? ` The per-table cap of ${e.limit} was reached — run it again to continue.` : "";
				j("cleanup-orphaned-stats", `Deleted ${e.total} orphaned statistics rows.${t}`);
			} catch (e) {
				M("cleanup-orphaned-stats", e, "Failed to clean up orphaned statistics.");
			} finally {
				k["cleanup-orphaned-stats"] = !1;
			}
		}
		async function jt() {
			k["reap-scan-jobs"] = !0;
			try {
				let { data: e } = await E.reapScanJobs(), t = e.floor_applied ? ` The requested age of ${e.requested_older_than_seconds}s was raised to the ${e.older_than_seconds}s minimum.` : "";
				j("reap-scan-jobs", `Reaped ${e.reaped} stale scan jobs.${t}`);
			} catch (e) {
				M("reap-scan-jobs", e, "Failed to reap stale scan jobs.");
			} finally {
				k["reap-scan-jobs"] = !1;
			}
		}
		async function Mt() {
			k["reap-transcode-jobs"] = !0;
			try {
				let { data: e } = await E.reapTranscodeJobs();
				j("reap-transcode-jobs", `Reaped ${e.reaped} stale transcode jobs.`);
			} catch (e) {
				M("reap-transcode-jobs", e, "Failed to reap stale transcode jobs.");
			} finally {
				k["reap-transcode-jobs"] = !1;
			}
		}
		async function Nt() {
			k["backup-create"] = !0;
			try {
				j("backup-create", (await vt.create({})).message || "Backup created.");
			} catch (e) {
				M("backup-create", e, "Failed to create a backup.");
			} finally {
				k["backup-create"] = !1;
			}
		}
		let Z = b(null);
		async function Pt() {
			k["update-status"] = !0;
			try {
				let e = await yt.check();
				Z.value = e, j("update-status", e.updateAvailable ? `Check dispatched. Update available: ${e.latestVersion ?? "unknown"} (running ${e.currentVersion}).` : `Check dispatched. Up to date on ${e.currentVersion}.`);
			} catch (e) {
				M("update-status", e, "Failed to trigger the update check.");
			} finally {
				k["update-status"] = !1;
			}
		}
		function Q(e) {
			let t = A[e];
			return t === null ? "" : `admin-tasks__feedback--${t.tone}`;
		}
		function Ft(e) {
			return e === "completed" ? "success" : e === "failed" ? "error" : e === "running" ? "info" : "neutral";
		}
		function $() {
			document.hidden ? (H(), G()) : z === 0 ? U() : z < C && V() && Ct();
		}
		return ce(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", $), St(), W();
		}), se(() => {
			H(), G(), typeof document < "u" && document.removeEventListener("visibilitychange", $);
		}), (e, t) => {
			let n = ue("RouterLink");
			return v(), f("div", me, [
				p("header", he, [t[10] ||= p("h1", { class: "admin-tasks__title" }, "Tasks", -1), h(o, {
					variant: "ghost",
					size: "sm",
					"left-icon": "refresh",
					loading: I.value,
					onClick: t[0] ||= (e) => W(!0)
				}, {
					default: S(() => [...t[9] ||= [m(" Refresh jobs ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				h(ie, {
					links: de(s).tasks.links,
					details: de(s).tasks.details
				}, {
					default: S(() => [...t[11] ||= [
						m(" Run the server’s maintenance work by hand. ", -1),
						p("strong", null, "Sync", -1),
						m(" tasks finish before the button stops spinning and report their numbers here; ", -1),
						p("strong", null, "queued", -1),
						m(" tasks are handed to the maintenance worker and appear in ", -1),
						p("strong", null, "Recent jobs", -1),
						m(" below. Firing a queued task that is already running does not start a second one. ", -1)
					]]),
					_: 1
				}, 8, ["links", "details"]),
				p("section", ge, [
					t[20] ||= p("h2", {
						id: "tasks-library-heading",
						class: "admin-tasks__subtitle"
					}, "Library", -1),
					p("div", _e, [
						p("div", ve, [
							p("h3", ye, x(P("dedupe-paths").label), 1),
							h(a, { tone: "info" }, {
								default: S(() => [...t[12] ||= [m("queued", -1)]]),
								_: 1
							}),
							h(a, { tone: "warning" }, {
								default: S(() => [...t[13] ||= [m("destructive", -1)]]),
								_: 1
							})
						]),
						p("p", be, x(P("dedupe-paths").description), 1),
						p("fieldset", xe, [
							t[16] ||= p("legend", { class: "admin-tasks__legend" }, "Mode", -1),
							p("label", Se, [pe(p("input", {
								"onUpdate:modelValue": t[1] ||= (e) => q.value = e,
								type: "radio",
								name: "dedupe-mode",
								value: "preview"
							}, null, 512), [[fe, q.value]]), t[14] ||= p("span", null, "Dry run — report what would be merged, change nothing", -1)]),
							p("label", Ce, [pe(p("input", {
								"onUpdate:modelValue": t[2] ||= (e) => q.value = e,
								type: "radio",
								name: "dedupe-mode",
								value: "apply"
							}, null, 512), [[fe, q.value]]), t[15] ||= p("span", null, "Apply — permanently merge the duplicate rows", -1)])
						]),
						Y.value ? (v(), f("p", we, " Apply mode is armed: this run will delete duplicate media rows. ")) : (v(), f("p", Te, " Dry-run mode: nothing will be changed. ")),
						p("div", Ee, [h(o, {
							variant: Y.value ? "danger" : "solid",
							size: "sm",
							loading: k["dedupe-paths"],
							onClick: Dt
						}, {
							default: S(() => [m(x(Y.value ? "Merge duplicate paths (apply)" : "Merge duplicate paths (dry run)"), 1)]),
							_: 1
						}, 8, ["variant", "loading"])]),
						A["dedupe-paths"] ? (v(), f("p", {
							key: 2,
							class: _(["admin-tasks__feedback", Q("dedupe-paths")]),
							role: "status"
						}, x(A["dedupe-paths"]?.text), 3)) : d("", !0)
					]),
					p("p", De, [
						t[18] ||= m(" There is no server endpoint that scans every library at once. Scans are started per library on the ", -1),
						h(n, { to: { name: "admin-libraries" } }, {
							default: S(() => [...t[17] ||= [m("Libraries", -1)]]),
							_: 1
						}),
						t[19] ||= m(" page. ", -1)
					])
				]),
				t[58] ||= p("section", {
					class: "admin-tasks__section",
					"aria-labelledby": "tasks-recommendations-heading"
				}, [p("h2", {
					id: "tasks-recommendations-heading",
					class: "admin-tasks__subtitle"
				}, "Recommendations"), p("p", { class: "admin-tasks__note" }, " There is no server endpoint that recomputes similarity across every item. Similarity is computed per item in the background as media is scanned, and recommendations are derived from those scores automatically. ")], -1),
				p("section", Oe, [
					t[29] ||= p("h2", {
						id: "tasks-stats-heading",
						class: "admin-tasks__subtitle"
					}, "Stats & health", -1),
					p("div", ke, [
						p("div", Ae, [p("h3", je, x(P("storage-snapshot").label), 1), h(a, { tone: "info" }, {
							default: S(() => [...t[21] ||= [m("queued", -1)]]),
							_: 1
						})]),
						p("p", Me, x(P("storage-snapshot").description), 1),
						p("div", Ne, [h(o, {
							variant: "solid",
							size: "sm",
							loading: k["storage-snapshot"],
							onClick: kt
						}, {
							default: S(() => [...t[22] ||= [m(" Take storage snapshot ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["storage-snapshot"] ? (v(), f("p", {
							key: 0,
							class: _(["admin-tasks__feedback", Q("storage-snapshot")]),
							role: "status"
						}, x(A["storage-snapshot"]?.text), 3)) : d("", !0)
					]),
					p("div", Pe, [
						p("div", Fe, [
							p("h3", Ie, x(P("cleanup-orphaned-stats").label), 1),
							h(a, { tone: "neutral" }, {
								default: S(() => [...t[23] ||= [m("sync", -1)]]),
								_: 1
							}),
							h(a, { tone: "warning" }, {
								default: S(() => [...t[24] ||= [m("destructive", -1)]]),
								_: 1
							})
						]),
						p("p", Le, x(P("cleanup-orphaned-stats").description), 1),
						p("div", Re, [h(o, {
							variant: "danger",
							size: "sm",
							loading: k["cleanup-orphaned-stats"],
							onClick: t[3] ||= (e) => X.value = !0
						}, {
							default: S(() => [...t[25] ||= [m(" Clean up orphaned stats ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["cleanup-orphaned-stats"] ? (v(), f("p", {
							key: 0,
							class: _(["admin-tasks__feedback", Q("cleanup-orphaned-stats")]),
							role: "status"
						}, x(A["cleanup-orphaned-stats"]?.text), 3)) : d("", !0)
					]),
					p("div", ze, [t[28] ||= p("div", { class: "admin-tasks__card-head" }, [p("h3", { class: "admin-tasks__card-title" }, "Recent jobs")], -1), I.value ? (v(), f("div", Be, [h(ne, {
						variant: "text",
						lines: 3
					})])) : F.value.length === 0 ? (v(), f(l, { key: 1 }, [L.value ? (v(), ae(re, {
						key: 0,
						icon: "alert",
						title: "Couldn’t load maintenance jobs",
						description: L.value
					}, {
						actions: S(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[4] ||= (e) => W(!0)
						}, {
							default: S(() => [...t[26] ||= [m("Retry jobs", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : (v(), f("p", Ve, "No maintenance jobs yet."))], 64)) : (v(), f(l, { key: 2 }, [L.value ? (v(), f("p", He, x(L.value), 1)) : d("", !0), p("table", Ue, [t[27] ||= p("thead", null, [p("tr", null, [
						p("th", { scope: "col" }, "Task"),
						p("th", { scope: "col" }, "Status"),
						p("th", { scope: "col" }, "Queued"),
						p("th", { scope: "col" }, "Finished"),
						p("th", { scope: "col" }, "Error")
					])], -1), p("tbody", null, [(v(!0), f(l, null, le(F.value, (e) => (v(), f("tr", { key: e.id }, [
						p("td", null, x(e.task), 1),
						p("td", null, [h(a, { tone: Ft(e.status) }, {
							default: S(() => [m(x(e.status), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						p("td", We, x(e.queued_at ?? "—"), 1),
						p("td", Ge, x(e.completed_at ?? "—"), 1),
						p("td", Ke, x(e.error ?? ""), 1)
					]))), 128))])])], 64))])
				]),
				p("section", qe, [t[35] ||= p("h2", {
					id: "tasks-backup-heading",
					class: "admin-tasks__subtitle"
				}, "Backups", -1), p("div", Je, [
					p("div", Ye, [t[31] ||= p("h3", { class: "admin-tasks__card-title" }, "Create a backup now", -1), h(a, { tone: "neutral" }, {
						default: S(() => [...t[30] ||= [m("sync", -1)]]),
						_: 1
					})]),
					t[34] ||= p("p", { class: "admin-tasks__desc" }, " Snapshot the database and settings immediately, outside the automatic schedule. ", -1),
					p("div", Xe, [h(o, {
						variant: "solid",
						size: "sm",
						loading: k["backup-create"],
						onClick: Nt
					}, {
						default: S(() => [...t[32] ||= [m(" Create backup now ", -1)]]),
						_: 1
					}, 8, ["loading"]), h(n, {
						to: { name: "admin-backup" },
						class: "admin-tasks__link"
					}, {
						default: S(() => [...t[33] ||= [m(" Go to Backup ", -1)]]),
						_: 1
					})]),
					A["backup-create"] ? (v(), f("p", {
						key: 0,
						class: _(["admin-tasks__feedback", Q("backup-create")]),
						role: "status"
					}, x(A["backup-create"]?.text), 3)) : d("", !0)
				])]),
				p("section", Ze, [
					t[40] ||= p("h2", {
						id: "tasks-reapers-heading",
						class: "admin-tasks__subtitle"
					}, "Reapers", -1),
					p("div", Qe, [
						p("div", $e, [p("h3", et, x(P("reap-scan-jobs").label), 1), h(a, { tone: "neutral" }, {
							default: S(() => [...t[36] ||= [m("sync", -1)]]),
							_: 1
						})]),
						p("p", tt, x(P("reap-scan-jobs").description), 1),
						p("div", nt, [h(o, {
							variant: "solid",
							size: "sm",
							loading: k["reap-scan-jobs"],
							onClick: jt
						}, {
							default: S(() => [...t[37] ||= [m(" Reap stale scan jobs ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["reap-scan-jobs"] ? (v(), f("p", {
							key: 0,
							class: _(["admin-tasks__feedback", Q("reap-scan-jobs")]),
							role: "status"
						}, x(A["reap-scan-jobs"]?.text), 3)) : d("", !0)
					]),
					p("div", rt, [
						p("div", it, [p("h3", at, x(P("reap-transcode-jobs").label), 1), h(a, { tone: "neutral" }, {
							default: S(() => [...t[38] ||= [m("sync", -1)]]),
							_: 1
						})]),
						p("p", ot, x(P("reap-transcode-jobs").description), 1),
						p("div", st, [h(o, {
							variant: "solid",
							size: "sm",
							loading: k["reap-transcode-jobs"],
							onClick: Mt
						}, {
							default: S(() => [...t[39] ||= [m(" Reap stale transcode jobs ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["reap-transcode-jobs"] ? (v(), f("p", {
							key: 0,
							class: _(["admin-tasks__feedback", Q("reap-transcode-jobs")]),
							role: "status"
						}, x(A["reap-transcode-jobs"]?.text), 3)) : d("", !0)
					])
				]),
				p("section", ct, [t[44] ||= p("h2", {
					id: "tasks-plugins-heading",
					class: "admin-tasks__subtitle"
				}, "Plugins", -1), p("p", lt, [
					t[42] ||= m(" Checking for and applying plugin updates lives on the ", -1),
					h(n, { to: { name: "admin-plugins" } }, {
						default: S(() => [...t[41] ||= [m("Plugins", -1)]]),
						_: 1
					}),
					t[43] ||= m(" page, which already owns the per-plugin update list and the catalogue pin. ", -1)
				])]),
				t[59] ||= p("section", {
					class: "admin-tasks__section",
					"aria-labelledby": "tasks-newsletter-heading"
				}, [p("h2", {
					id: "tasks-newsletter-heading",
					class: "admin-tasks__subtitle"
				}, "Newsletter"), p("p", { class: "admin-tasks__note" }, " There is no server endpoint that sends the newsletter immediately. It is sent on the server's weekly schedule, configured in the server settings. ")], -1),
				p("section", ut, [
					t[51] ||= p("h2", {
						id: "tasks-server-heading",
						class: "admin-tasks__subtitle"
					}, "Server", -1),
					p("div", dt, [
						t[46] ||= p("div", { class: "admin-tasks__card-head" }, [p("h3", { class: "admin-tasks__card-title" }, "Update status")], -1),
						t[47] ||= p("p", { class: "admin-tasks__desc" }, " The version check also runs in the background on the server. This triggers one check now; the reply carries the status persisted at response time, so an async transport's own result lands on the next trigger or the background poll. ", -1),
						p("div", ft, [h(o, {
							variant: "solid",
							size: "sm",
							loading: k["update-status"],
							onClick: Pt
						}, {
							default: S(() => [...t[45] ||= [m(" Check for updates now ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						Z.value ? (v(), f("p", pt, " Running " + x(Z.value.currentVersion) + " · latest seen " + x(Z.value.latestVersion ?? "unknown"), 1)) : d("", !0),
						A["update-status"] ? (v(), f("p", {
							key: 1,
							class: _(["admin-tasks__feedback", Q("update-status")]),
							role: "status"
						}, x(A["update-status"]?.text), 3)) : d("", !0)
					]),
					p("p", mt, [
						t[49] ||= m(" Restarting the server is on the ", -1),
						h(n, { to: { name: "admin-settings" } }, {
							default: S(() => [...t[48] ||= [m("Settings", -1)]]),
							_: 1
						}),
						t[50] ||= m(" page, which already owns that control. ", -1)
					])
				]),
				h(te, {
					"model-value": X.value,
					title: "Clean up orphaned stats",
					size: "sm",
					"onUpdate:modelValue": t[6] ||= (e) => X.value = !1
				}, {
					footer: S(() => [h(o, {
						variant: "ghost",
						size: "sm",
						onClick: t[5] ||= (e) => X.value = !1
					}, {
						default: S(() => [...t[52] ||= [m("Cancel", -1)]]),
						_: 1
					}), h(o, {
						variant: "danger",
						size: "sm",
						loading: k["cleanup-orphaned-stats"],
						onClick: At
					}, {
						default: S(() => [...t[53] ||= [m(" Delete orphaned stats ", -1)]]),
						_: 1
					}, 8, ["loading"])]),
					default: S(() => [t[54] ||= p("p", null, [m(" This permanently deletes statistics rows whose media item no longer exists. It cannot be undone. "), p("strong", null, "Continue?")], -1)]),
					_: 1
				}, 8, ["model-value"]),
				h(te, {
					"model-value": J.value,
					title: "Apply duplicate-path merge",
					size: "sm",
					"onUpdate:modelValue": t[8] ||= (e) => J.value = !1
				}, {
					footer: S(() => [h(o, {
						variant: "ghost",
						size: "sm",
						onClick: t[7] ||= (e) => J.value = !1
					}, {
						default: S(() => [...t[55] ||= [m("Cancel", -1)]]),
						_: 1
					}), h(o, {
						variant: "danger",
						size: "sm",
						loading: k["dedupe-paths"],
						onClick: Ot
					}, {
						default: S(() => [...t[56] ||= [m(" Merge for real ", -1)]]),
						_: 1
					}, 8, ["loading"])]),
					default: S(() => [t[57] ||= p("p", null, [m(" Apply mode permanently merges duplicate media rows and deletes the losers. Run a dry run first if you have not. "), p("strong", null, "Continue?")], -1)]),
					_: 1
				}, 8, ["model-value"])
			]);
		};
	}
}), [["__scopeId", "data-v-bd0a042e"]]);
export { w as default };

//# sourceMappingURL=TasksPage-Cy3a5R3C.js.map