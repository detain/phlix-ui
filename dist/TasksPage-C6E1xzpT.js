import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as u, onBeforeUnmount as ee, onMounted as te, openBlock as d, reactive as f, ref as p, renderList as ne, resolveComponent as re, toDisplayString as m, unref as h, vModelRadio as ie, withCtx as g, withDirectives as _ } from "vue";
import { t as ae } from "./client-56H697Xo.js";
import { t as oe } from "./maintenance-CQUocKgM.js";
import { t as se } from "./backup-D80vnoJ7.js";
import { t as ce } from "./updates-CCHSQAhj.js";
import { t as le } from "./useToastStore-C-q9iRWV.js";
import { r as v } from "./wireErrors-spflSUqr.js";
import { t as ue } from "./useSequencedFetch-CL2OpUsD.js";
import { t as y } from "./Badge-CU4oiu5A.js";
import { t as b } from "./Button-CvISsL1K.js";
import { t as de } from "./Modal-DC1pWQ7U.js";
import { t as et } from "./Skeleton-BYvmo4Wh.js";
import { t as tt } from "./EmptyState-C6OX1yXY.js";
import { t as nt } from "./PageHint-CR_NSel3.js";
import { t as rt } from "./helpLinks-CN9XVFOD.js";
import { t as it } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/TasksPage.vue?vue&type=script&setup=true&lang.ts
var at = { class: "admin-tasks" }, ot = { class: "admin-tasks__head" }, st = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-library-heading"
}, ct = { class: "admin-tasks__card" }, lt = { class: "admin-tasks__card-head" }, ut = { class: "admin-tasks__card-title" }, dt = { class: "admin-tasks__desc" }, en = { class: "admin-tasks__modes" }, tn = { class: "admin-tasks__mode" }, nn = { class: "admin-tasks__mode" }, rn = {
	key: 0,
	class: "admin-tasks__armed",
	role: "status"
}, an = {
	key: 1,
	class: "admin-tasks__safe",
	role: "status"
}, on = { class: "admin-tasks__actions" }, sn = { class: "admin-tasks__note" }, cn = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-stats-heading"
}, ln = { class: "admin-tasks__card" }, un = { class: "admin-tasks__card-head" }, dn = { class: "admin-tasks__card-title" }, er = { class: "admin-tasks__desc" }, tr = { class: "admin-tasks__actions" }, nr = { class: "admin-tasks__card" }, rr = { class: "admin-tasks__card-head" }, ir = { class: "admin-tasks__card-title" }, ar = { class: "admin-tasks__desc" }, or = { class: "admin-tasks__actions" }, sr = { class: "admin-tasks__card" }, cr = {
	key: 0,
	class: "admin-tasks__skel"
}, lr = {
	key: 1,
	class: "admin-tasks__desc"
}, ur = {
	key: 0,
	class: "admin-tasks__poll-failure",
	role: "alert"
}, dr = { class: "admin__table-wrap" }, ei = {
	class: "admin-tasks__table",
	"aria-label": "Recent maintenance jobs"
}, ti = { class: "admin-tasks__date" }, ni = { class: "admin-tasks__date" }, ri = { class: "admin-tasks__err" }, ii = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-backup-heading"
}, ai = { class: "admin-tasks__card" }, oi = { class: "admin-tasks__card-head" }, si = { class: "admin-tasks__actions" }, ci = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-reapers-heading"
}, li = { class: "admin-tasks__card" }, ui = { class: "admin-tasks__card-head" }, di = { class: "admin-tasks__card-title" }, ea = { class: "admin-tasks__desc" }, ta = { class: "admin-tasks__actions" }, na = { class: "admin-tasks__card" }, ra = { class: "admin-tasks__card-head" }, ia = { class: "admin-tasks__card-title" }, aa = { class: "admin-tasks__desc" }, oa = { class: "admin-tasks__actions" }, sa = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-plugins-heading"
}, ca = { class: "admin-tasks__note" }, la = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-server-heading"
}, ua = { class: "admin-tasks__card" }, da = { class: "admin-tasks__actions" }, eo = {
	key: 0,
	class: "admin-tasks__desc"
}, to = { class: "admin-tasks__note" }, x = "Couldn’t load maintenance jobs", no = 5e3, S = 3, ro = 1e4, C = /*#__PURE__*/ it(/* @__PURE__ */ c({
	__name: "TasksPage",
	props: { client: {} },
	setup(c) {
		let it = c, C = l("apiBase", ""), w = l("phlixConfig", null), io = t(() => typeof C == "string" ? C : C?.value ?? ""), T = it.client ?? new ae({ baseUrl: io.value }), E = new oe(T), ao = new se(T), oo = new ce(T), D = le(), O = [
			"dedupe-paths",
			"storage-snapshot",
			"cleanup-orphaned-stats",
			"reap-scan-jobs",
			"reap-transcode-jobs",
			"backup-create",
			"update-status"
		], k = f(Object.fromEntries(O.map((e) => [e, !1]))), A = f(Object.fromEntries(O.map((e) => [e, null])));
		function j(e, t) {
			A[e] = {
				tone: "success",
				text: t
			}, D.success(t);
		}
		function M(e, t, n) {
			let r = v(t, n, w?.locale);
			A[e] = {
				tone: "error",
				text: r
			}, D.error(r);
		}
		let so = {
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
		}, N = p([]);
		function P(e) {
			return N.value.find((t) => t.task === e) ?? so[e];
		}
		async function co() {
			try {
				N.value = await E.listTasks();
			} catch {
				N.value = [];
			}
		}
		let F = p([]), I = p(!0), L = p(null), R = null, z = 0, B = null;
		function V() {
			return F.value.some((e) => e.status === "queued" || e.status === "running");
		}
		function H() {
			R !== null && (clearInterval(R), R = null);
		}
		function U() {
			V() ? R === null && (R = setInterval(() => {
				W();
			}, no)) : H();
		}
		let lo = ue();
		async function W(e = !1) {
			await lo.run(() => E.listJobs({ limit: 20 }), {
				apply: (e) => {
					F.value = e, L.value = null, z = 0, G();
				},
				fail: (t) => {
					L.value = v(t, x, w?.locale), e || (z += 1);
				},
				settle: () => {
					I.value = !1, L.value === null ? U() : (H(), V() && z < S && K());
				}
			});
		}
		function G() {
			B !== null && (clearTimeout(B), B = null);
		}
		function K() {
			B === null && (B = setTimeout(() => {
				B = null, W();
			}, ro));
		}
		function q(e, t, n) {
			let r = function(e, t) {
				let n = e.job?.id ?? "unknown";
				return e.created ? {
					fresh: !0,
					text: `${t}: queued a new run (job ${n}).`
				} : {
					fresh: !1,
					text: `${t}: already running — showing the existing job (${n}).`
				};
			}(t, n);
			(function(e) {
				e && (F.value = [e, ...F.value.filter((t) => t.id !== e.id)], U());
			})(t.job), r.fresh ? j(e, r.text) : function(e, t) {
				A[e] = {
					tone: "warning",
					text: t
				}, D.info(t);
			}(e, r.text);
		}
		let J = p("preview"), Y = p(!1), X = t(() => J.value === "apply");
		async function uo() {
			k["dedupe-paths"] = !0;
			let e = X.value;
			try {
				q("dedupe-paths", await E.dedupePaths({ apply: e }), e ? "Merge duplicate paths (APPLY)" : "Merge duplicate paths (dry run)");
			} catch (e) {
				M("dedupe-paths", e, "Couldn’t start the duplicate-path merge.");
			} finally {
				k["dedupe-paths"] = !1;
			}
		}
		function es() {
			X.value ? Y.value = !0 : uo();
		}
		function ts() {
			Y.value = !1, uo();
		}
		async function ns() {
			k["storage-snapshot"] = !0;
			try {
				q("storage-snapshot", await E.storageSnapshot(), "Storage snapshot");
			} catch (e) {
				M("storage-snapshot", e, "Couldn’t start the storage snapshot.");
			} finally {
				k["storage-snapshot"] = !1;
			}
		}
		let Z = p(!1);
		async function rs() {
			Z.value = !1, k["cleanup-orphaned-stats"] = !0;
			try {
				let { data: e } = await E.cleanupOrphanedStats(), t = e.truncated ? ` The per-table cap of ${e.limit} was reached — run it again to continue.` : "";
				j("cleanup-orphaned-stats", `Deleted ${e.total} orphaned statistics rows.${t}`);
			} catch (e) {
				M("cleanup-orphaned-stats", e, "Couldn’t clean up orphaned statistics.");
			} finally {
				k["cleanup-orphaned-stats"] = !1;
			}
		}
		async function is() {
			k["reap-scan-jobs"] = !0;
			try {
				let { data: e } = await E.reapScanJobs(), t = e.floor_applied ? ` The requested age of ${e.requested_older_than_seconds}s was raised to the ${e.older_than_seconds}s minimum.` : "";
				j("reap-scan-jobs", `Reaped ${e.reaped} stale scan jobs.${t}`);
			} catch (e) {
				M("reap-scan-jobs", e, "Couldn’t reap stale scan jobs.");
			} finally {
				k["reap-scan-jobs"] = !1;
			}
		}
		async function as() {
			k["reap-transcode-jobs"] = !0;
			try {
				let { data: e } = await E.reapTranscodeJobs();
				j("reap-transcode-jobs", `Reaped ${e.reaped} stale transcode jobs.`);
			} catch (e) {
				M("reap-transcode-jobs", e, "Couldn’t reap stale transcode jobs.");
			} finally {
				k["reap-transcode-jobs"] = !1;
			}
		}
		async function os() {
			k["backup-create"] = !0;
			try {
				j("backup-create", (await ao.create({})).message || "Backup created.");
			} catch (e) {
				M("backup-create", e, "Couldn’t create a backup.");
			} finally {
				k["backup-create"] = !1;
			}
		}
		let Q = p(null);
		async function ss() {
			k["update-status"] = !0;
			try {
				let e = await oo.check();
				Q.value = e, j("update-status", e.updateAvailable ? `Check dispatched. Update available: ${e.latestVersion ?? "unknown"} (running ${e.currentVersion}).` : `Check dispatched. Up to date on ${e.currentVersion}.`);
			} catch (e) {
				M("update-status", e, "Couldn’t trigger the update check.");
			} finally {
				k["update-status"] = !1;
			}
		}
		function $(e) {
			let t = A[e];
			return t === null ? "" : `admin-tasks__feedback--${t.tone}`;
		}
		function cs() {
			document.hidden ? (H(), G()) : z === 0 ? U() : z < S && V() && K();
		}
		return te(() => {
			document.addEventListener("visibilitychange", cs), co(), W();
		}), ee(() => {
			H(), G(), document.removeEventListener("visibilitychange", cs);
		}), (t, c) => {
			let l = re("RouterLink");
			return d(), i("div", at, [
				a("header", ot, [c[10] ||= a("h1", { class: "admin-tasks__title" }, "Tasks", -1), s(b, {
					variant: "ghost",
					size: "sm",
					"left-icon": "refresh",
					loading: I.value,
					onClick: c[0] ||= (e) => W(!0)
				}, {
					default: g(() => [...c[9] ||= [o(" Refresh jobs ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				s(nt, {
					links: h(rt).tasks.links,
					details: h(rt).tasks.details
				}, {
					default: g(() => [...c[11] ||= [
						o(" Run the server’s maintenance work by hand. ", -1),
						a("strong", null, "Sync", -1),
						o(" tasks finish before the button stops spinning and report their numbers here; ", -1),
						a("strong", null, "Queued", -1),
						o(" tasks are handed to the maintenance worker and appear in ", -1),
						a("strong", null, "Recent jobs", -1),
						o(" below. Firing a queued task that is already running does not start a second one. ", -1)
					]]),
					_: 1
				}, 8, ["links", "details"]),
				a("section", st, [
					c[20] ||= a("h2", {
						id: "tasks-library-heading",
						class: "admin-tasks__subtitle"
					}, "Library", -1),
					a("div", ct, [
						a("div", lt, [
							a("h3", ut, m(P("dedupe-paths").label), 1),
							s(y, { tone: "info" }, {
								default: g(() => [...c[12] ||= [o("Queued", -1)]]),
								_: 1
							}),
							s(y, { tone: "warning" }, {
								default: g(() => [...c[13] ||= [o("Destructive", -1)]]),
								_: 1
							})
						]),
						a("p", dt, m(P("dedupe-paths").description), 1),
						a("fieldset", en, [
							c[16] ||= a("legend", { class: "admin-tasks__legend" }, "Mode", -1),
							a("label", tn, [_(a("input", {
								"onUpdate:modelValue": c[1] ||= (e) => J.value = e,
								type: "radio",
								name: "dedupe-mode",
								value: "preview"
							}, null, 512), [[ie, J.value]]), c[14] ||= a("span", null, "Dry run — report what would be merged, change nothing", -1)]),
							a("label", nn, [_(a("input", {
								"onUpdate:modelValue": c[2] ||= (e) => J.value = e,
								type: "radio",
								name: "dedupe-mode",
								value: "apply"
							}, null, 512), [[ie, J.value]]), c[15] ||= a("span", null, "Apply — permanently merge the duplicate rows", -1)])
						]),
						X.value ? (d(), i("p", rn, " Apply mode is armed: this run will delete duplicate media rows. ")) : (d(), i("p", an, " Dry-run mode: nothing will be changed. ")),
						a("div", on, [s(b, {
							variant: X.value ? "danger" : "solid",
							size: "sm",
							loading: k["dedupe-paths"],
							onClick: es
						}, {
							default: g(() => [o(m(X.value ? "Merge duplicate paths (apply)" : "Merge duplicate paths (dry run)"), 1)]),
							_: 1
						}, 8, ["variant", "loading"])]),
						A["dedupe-paths"] ? (d(), i("p", {
							key: 2,
							class: u(["admin-tasks__feedback", $("dedupe-paths")]),
							role: "status"
						}, m(A["dedupe-paths"]?.text), 3)) : r("", !0)
					]),
					a("p", sn, [
						c[18] ||= o(" There is no server endpoint that scans every library at once. Scans are started per library on the ", -1),
						s(l, { to: { name: "admin-libraries" } }, {
							default: g(() => [...c[17] ||= [o("Libraries", -1)]]),
							_: 1
						}),
						c[19] ||= o(" page. ", -1)
					])
				]),
				c[58] ||= a("section", {
					class: "admin-tasks__section",
					"aria-labelledby": "tasks-recommendations-heading"
				}, [a("h2", {
					id: "tasks-recommendations-heading",
					class: "admin-tasks__subtitle"
				}, "Recommendations"), a("p", { class: "admin-tasks__note" }, " There is no server endpoint that recomputes similarity across every item. Similarity is computed per item in the background as media is scanned, and recommendations are derived from those scores automatically. ")], -1),
				a("section", cn, [
					c[29] ||= a("h2", {
						id: "tasks-stats-heading",
						class: "admin-tasks__subtitle"
					}, "Stats & health", -1),
					a("div", ln, [
						a("div", un, [a("h3", dn, m(P("storage-snapshot").label), 1), s(y, { tone: "info" }, {
							default: g(() => [...c[21] ||= [o("Queued", -1)]]),
							_: 1
						})]),
						a("p", er, m(P("storage-snapshot").description), 1),
						a("div", tr, [s(b, {
							variant: "solid",
							size: "sm",
							loading: k["storage-snapshot"],
							onClick: ns
						}, {
							default: g(() => [...c[22] ||= [o(" Take storage snapshot ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["storage-snapshot"] ? (d(), i("p", {
							key: 0,
							class: u(["admin-tasks__feedback", $("storage-snapshot")]),
							role: "status"
						}, m(A["storage-snapshot"]?.text), 3)) : r("", !0)
					]),
					a("div", nr, [
						a("div", rr, [
							a("h3", ir, m(P("cleanup-orphaned-stats").label), 1),
							s(y, { tone: "neutral" }, {
								default: g(() => [...c[23] ||= [o("Sync", -1)]]),
								_: 1
							}),
							s(y, { tone: "warning" }, {
								default: g(() => [...c[24] ||= [o("Destructive", -1)]]),
								_: 1
							})
						]),
						a("p", ar, m(P("cleanup-orphaned-stats").description), 1),
						a("div", or, [s(b, {
							variant: "danger",
							size: "sm",
							loading: k["cleanup-orphaned-stats"],
							onClick: c[3] ||= (e) => Z.value = !0
						}, {
							default: g(() => [...c[25] ||= [o(" Clean up orphaned stats ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["cleanup-orphaned-stats"] ? (d(), i("p", {
							key: 0,
							class: u(["admin-tasks__feedback", $("cleanup-orphaned-stats")]),
							role: "status"
						}, m(A["cleanup-orphaned-stats"]?.text), 3)) : r("", !0)
					]),
					a("div", sr, [c[28] ||= a("div", { class: "admin-tasks__card-head" }, [a("h3", { class: "admin-tasks__card-title" }, "Recent jobs")], -1), I.value ? (d(), i("div", cr, [s(et, {
						variant: "text",
						lines: 3
					})])) : F.value.length === 0 ? (d(), i(e, { key: 1 }, [L.value ? (d(), n(tt, {
						key: 0,
						icon: "alert",
						title: x,
						description: L.value && L.value !== x ? L.value : void 0,
						role: "alert"
					}, {
						actions: g(() => [s(b, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: c[4] ||= (e) => W(!0)
						}, {
							default: g(() => [...c[26] ||= [o("Retry jobs", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : (d(), i("p", lr, "No maintenance jobs yet."))], 64)) : (d(), i(e, { key: 2 }, [L.value ? (d(), i("p", ur, m(L.value), 1)) : r("", !0), a("div", dr, [a("table", ei, [c[27] ||= a("thead", null, [a("tr", null, [
						a("th", { scope: "col" }, "Task"),
						a("th", { scope: "col" }, "Status"),
						a("th", { scope: "col" }, "Queued"),
						a("th", { scope: "col" }, "Finished"),
						a("th", { scope: "col" }, "Error")
					])], -1), a("tbody", null, [(d(!0), i(e, null, ne(F.value, (e) => {
						var t;
						return d(), i("tr", { key: e.id }, [
							a("td", null, m(e.task), 1),
							a("td", null, [s(y, { tone: (t = e.status) === "completed" ? "success" : t === "failed" ? "error" : t === "running" ? "info" : "neutral" }, {
								default: g(() => [o(m(e.status), 1)]),
								_: 2
							}, 1032, ["tone"])]),
							a("td", ti, m(e.queued_at ?? "—"), 1),
							a("td", ni, m(e.completed_at ?? "—"), 1),
							a("td", ri, m(e.error ?? ""), 1)
						]);
					}), 128))])])])], 64))])
				]),
				a("section", ii, [c[35] ||= a("h2", {
					id: "tasks-backup-heading",
					class: "admin-tasks__subtitle"
				}, "Backups", -1), a("div", ai, [
					a("div", oi, [c[31] ||= a("h3", { class: "admin-tasks__card-title" }, "Create a backup now", -1), s(y, { tone: "neutral" }, {
						default: g(() => [...c[30] ||= [o("Sync", -1)]]),
						_: 1
					})]),
					c[34] ||= a("p", { class: "admin-tasks__desc" }, " Snapshot the database and settings immediately, outside the automatic schedule. ", -1),
					a("div", si, [s(b, {
						variant: "solid",
						size: "sm",
						loading: k["backup-create"],
						onClick: os
					}, {
						default: g(() => [...c[32] ||= [o(" Create backup now ", -1)]]),
						_: 1
					}, 8, ["loading"]), s(l, {
						to: { name: "admin-backup" },
						class: "admin-tasks__link"
					}, {
						default: g(() => [...c[33] ||= [o(" Go to Backup ", -1)]]),
						_: 1
					})]),
					A["backup-create"] ? (d(), i("p", {
						key: 0,
						class: u(["admin-tasks__feedback", $("backup-create")]),
						role: "status"
					}, m(A["backup-create"]?.text), 3)) : r("", !0)
				])]),
				a("section", ci, [
					c[40] ||= a("h2", {
						id: "tasks-reapers-heading",
						class: "admin-tasks__subtitle"
					}, "Reapers", -1),
					a("div", li, [
						a("div", ui, [a("h3", di, m(P("reap-scan-jobs").label), 1), s(y, { tone: "neutral" }, {
							default: g(() => [...c[36] ||= [o("Sync", -1)]]),
							_: 1
						})]),
						a("p", ea, m(P("reap-scan-jobs").description), 1),
						a("div", ta, [s(b, {
							variant: "solid",
							size: "sm",
							loading: k["reap-scan-jobs"],
							onClick: is
						}, {
							default: g(() => [...c[37] ||= [o(" Reap stale scan jobs ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["reap-scan-jobs"] ? (d(), i("p", {
							key: 0,
							class: u(["admin-tasks__feedback", $("reap-scan-jobs")]),
							role: "status"
						}, m(A["reap-scan-jobs"]?.text), 3)) : r("", !0)
					]),
					a("div", na, [
						a("div", ra, [a("h3", ia, m(P("reap-transcode-jobs").label), 1), s(y, { tone: "neutral" }, {
							default: g(() => [...c[38] ||= [o("Sync", -1)]]),
							_: 1
						})]),
						a("p", aa, m(P("reap-transcode-jobs").description), 1),
						a("div", oa, [s(b, {
							variant: "solid",
							size: "sm",
							loading: k["reap-transcode-jobs"],
							onClick: as
						}, {
							default: g(() => [...c[39] ||= [o(" Reap stale transcode jobs ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["reap-transcode-jobs"] ? (d(), i("p", {
							key: 0,
							class: u(["admin-tasks__feedback", $("reap-transcode-jobs")]),
							role: "status"
						}, m(A["reap-transcode-jobs"]?.text), 3)) : r("", !0)
					])
				]),
				a("section", sa, [c[44] ||= a("h2", {
					id: "tasks-plugins-heading",
					class: "admin-tasks__subtitle"
				}, "Plugins", -1), a("p", ca, [
					c[42] ||= o(" Checking for and applying plugin updates lives on the ", -1),
					s(l, { to: { name: "admin-plugins" } }, {
						default: g(() => [...c[41] ||= [o("Plugins", -1)]]),
						_: 1
					}),
					c[43] ||= o(" page, which already owns the per-plugin update list and the catalogue pin. ", -1)
				])]),
				c[59] ||= a("section", {
					class: "admin-tasks__section",
					"aria-labelledby": "tasks-newsletter-heading"
				}, [a("h2", {
					id: "tasks-newsletter-heading",
					class: "admin-tasks__subtitle"
				}, "Newsletter"), a("p", { class: "admin-tasks__note" }, " There is no server endpoint that sends the newsletter immediately. It is sent on the server's weekly schedule, configured in the server settings. ")], -1),
				a("section", la, [
					c[51] ||= a("h2", {
						id: "tasks-server-heading",
						class: "admin-tasks__subtitle"
					}, "Server", -1),
					a("div", ua, [
						c[46] ||= a("div", { class: "admin-tasks__card-head" }, [a("h3", { class: "admin-tasks__card-title" }, "Update status")], -1),
						c[47] ||= a("p", { class: "admin-tasks__desc" }, " The version check also runs in the background on the server. This triggers one check now; the reply carries the status persisted at response time, so an async transport's own result lands on the next trigger or the background poll. ", -1),
						a("div", da, [s(b, {
							variant: "solid",
							size: "sm",
							loading: k["update-status"],
							onClick: ss
						}, {
							default: g(() => [...c[45] ||= [o(" Check for updates now ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						Q.value ? (d(), i("p", eo, " Running " + m(Q.value.currentVersion) + " · latest seen " + m(Q.value.latestVersion ?? "unknown"), 1)) : r("", !0),
						A["update-status"] ? (d(), i("p", {
							key: 1,
							class: u(["admin-tasks__feedback", $("update-status")]),
							role: "status"
						}, m(A["update-status"]?.text), 3)) : r("", !0)
					]),
					a("p", to, [
						c[49] ||= o(" Restarting the server is on the ", -1),
						s(l, { to: { name: "admin-settings" } }, {
							default: g(() => [...c[48] ||= [o("Settings", -1)]]),
							_: 1
						}),
						c[50] ||= o(" page, which already owns that control. ", -1)
					])
				]),
				s(de, {
					"model-value": Z.value,
					title: "Clean up orphaned stats",
					size: "sm",
					"onUpdate:modelValue": c[6] ||= (e) => Z.value = !1
				}, {
					footer: g(() => [s(b, {
						variant: "ghost",
						size: "sm",
						onClick: c[5] ||= (e) => Z.value = !1
					}, {
						default: g(() => [...c[52] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(b, {
						variant: "danger",
						size: "sm",
						loading: k["cleanup-orphaned-stats"],
						onClick: rs
					}, {
						default: g(() => [...c[53] ||= [o(" Delete orphaned stats ", -1)]]),
						_: 1
					}, 8, ["loading"])]),
					default: g(() => [c[54] ||= a("p", null, [o(" This permanently deletes statistics rows whose media item no longer exists. It cannot be undone. "), a("strong", null, "Continue?")], -1)]),
					_: 1
				}, 8, ["model-value"]),
				s(de, {
					"model-value": Y.value,
					title: "Apply duplicate-path merge",
					size: "sm",
					"onUpdate:modelValue": c[8] ||= (e) => Y.value = !1
				}, {
					footer: g(() => [s(b, {
						variant: "ghost",
						size: "sm",
						onClick: c[7] ||= (e) => Y.value = !1
					}, {
						default: g(() => [...c[55] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(b, {
						variant: "danger",
						size: "sm",
						loading: k["dedupe-paths"],
						onClick: ts
					}, {
						default: g(() => [...c[56] ||= [o(" Merge for real ", -1)]]),
						_: 1
					}, 8, ["loading"])]),
					default: g(() => [c[57] ||= a("p", null, [o(" Apply mode permanently merges duplicate media rows and deletes the losers. Run a dry run first if you have not. "), a("strong", null, "Continue?")], -1)]),
					_: 1
				}, 8, ["model-value"])
			]);
		};
	}
}), [["__scopeId", "data-v-5249aaae"]]);
export { C as default };

//# sourceMappingURL=TasksPage-C6E1xzpT.js.map