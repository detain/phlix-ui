import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as u, onBeforeUnmount as ee, onMounted as te, openBlock as d, reactive as f, ref as p, renderList as ne, resolveComponent as re, toDisplayString as m, unref as h, vModelRadio as g, withCtx as _, withDirectives as v } from "vue";
import { t as ie } from "./client-BcECtrP-.js";
import { t as ae } from "./maintenance-Bf5LuOXQ.js";
import { t as oe } from "./backup-BexBJPkM.js";
import { t as se } from "./updates-w9dfdvK_.js";
import { t as ce } from "./useToastStore-C-q9iRWV.js";
import { r as le } from "./wireErrors-DUOMCmX8.js";
import { t as y } from "./Badge-C7GqPYGo.js";
import { t as b } from "./Button-BPdIqb1d.js";
import { t as ue } from "./Modal-OX_eRDpc.js";
import { t as de } from "./Skeleton-DcwNpP2V.js";
import { t as et } from "./EmptyState-0x_3GxOz.js";
import { t as tt } from "./PageHint-CjVXuhQ7.js";
import { t as x } from "./helpLinks-CN9XVFOD.js";
import { f as nt } from "./messages-DNOvS52D.js";
// src/pages/admin/TasksPage.vue?vue&type=script&setup=true&lang.ts
var rt = { class: "admin-tasks" }, it = { class: "admin-tasks__head" }, at = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-library-heading"
}, ot = { class: "admin-tasks__card" }, st = { class: "admin-tasks__card-head" }, ct = { class: "admin-tasks__card-title" }, lt = { class: "admin-tasks__desc" }, ut = { class: "admin-tasks__modes" }, dt = { class: "admin-tasks__mode" }, en = { class: "admin-tasks__mode" }, tn = {
	key: 0,
	class: "admin-tasks__armed",
	role: "status"
}, nn = {
	key: 1,
	class: "admin-tasks__safe",
	role: "status"
}, rn = { class: "admin-tasks__actions" }, an = { class: "admin-tasks__note" }, on = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-stats-heading"
}, sn = { class: "admin-tasks__card" }, cn = { class: "admin-tasks__card-head" }, ln = { class: "admin-tasks__card-title" }, un = { class: "admin-tasks__desc" }, dn = { class: "admin-tasks__actions" }, er = { class: "admin-tasks__card" }, tr = { class: "admin-tasks__card-head" }, nr = { class: "admin-tasks__card-title" }, rr = { class: "admin-tasks__desc" }, ir = { class: "admin-tasks__actions" }, ar = { class: "admin-tasks__card" }, or = {
	key: 0,
	class: "admin-tasks__skel"
}, sr = {
	key: 1,
	class: "admin-tasks__desc"
}, cr = {
	key: 0,
	class: "admin-tasks__poll-failure",
	role: "alert"
}, lr = { class: "admin__table-wrap" }, ur = {
	class: "admin-tasks__table",
	"aria-label": "Recent maintenance jobs"
}, dr = { class: "admin-tasks__date" }, ei = { class: "admin-tasks__date" }, ti = { class: "admin-tasks__err" }, ni = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-backup-heading"
}, ri = { class: "admin-tasks__card" }, ii = { class: "admin-tasks__card-head" }, ai = { class: "admin-tasks__actions" }, oi = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-reapers-heading"
}, si = { class: "admin-tasks__card" }, ci = { class: "admin-tasks__card-head" }, li = { class: "admin-tasks__card-title" }, ui = { class: "admin-tasks__desc" }, di = { class: "admin-tasks__actions" }, ea = { class: "admin-tasks__card" }, ta = { class: "admin-tasks__card-head" }, na = { class: "admin-tasks__card-title" }, ra = { class: "admin-tasks__desc" }, ia = { class: "admin-tasks__actions" }, aa = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-plugins-heading"
}, oa = { class: "admin-tasks__note" }, sa = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-server-heading"
}, ca = { class: "admin-tasks__card" }, la = { class: "admin-tasks__actions" }, ua = {
	key: 0,
	class: "admin-tasks__desc"
}, da = { class: "admin-tasks__note" }, S = "Couldn’t load maintenance jobs", eo = 5e3, C = 3, to = 1e4, w = /*#__PURE__*/ nt(/* @__PURE__ */ c({
	__name: "TasksPage",
	props: { client: {} },
	setup(c) {
		let nt = c, w = l("apiBase", ""), no = l("phlixConfig", null), ro = t(() => typeof w == "string" ? w : w?.value ?? ""), T = nt.client ?? new ie({ baseUrl: ro.value }), E = new ae(T), io = new oe(T), ao = new se(T), D = ce(), O = [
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
			let r = le(t, n, no?.locale);
			A[e] = {
				tone: "error",
				text: r
			}, D.error(r);
		}
		let oo = {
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
			return N.value.find((t) => t.task === e) ?? oo[e];
		}
		async function so() {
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
			}, eo)) : H();
		}
		async function W(e = !1) {
			L.value = null;
			try {
				F.value = await E.listJobs({ limit: 20 }), z = 0, G();
			} catch (t) {
				L.value = le(t, S, no?.locale), e || (z += 1);
			} finally {
				I.value = !1, L.value === null ? U() : (H(), V() && z < C && K());
			}
		}
		function G() {
			B !== null && (clearTimeout(B), B = null);
		}
		function K() {
			B === null && (B = setTimeout(() => {
				B = null, W();
			}, to));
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
		async function co() {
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
		function lo() {
			X.value ? Y.value = !0 : co();
		}
		function uo() {
			Y.value = !1, co();
		}
		async function es() {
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
		async function ts() {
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
		async function ns() {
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
		async function rs() {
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
		async function is() {
			k["backup-create"] = !0;
			try {
				j("backup-create", (await io.create({})).message || "Backup created.");
			} catch (e) {
				M("backup-create", e, "Couldn’t create a backup.");
			} finally {
				k["backup-create"] = !1;
			}
		}
		let Q = p(null);
		async function as() {
			k["update-status"] = !0;
			try {
				let e = await ao.check();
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
		function os() {
			document.hidden ? (H(), G()) : z === 0 ? U() : z < C && V() && K();
		}
		return te(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", os), so(), W();
		}), ee(() => {
			H(), G(), typeof document < "u" && document.removeEventListener("visibilitychange", os);
		}), (t, c) => {
			let l = re("RouterLink");
			return d(), i("div", rt, [
				a("header", it, [c[10] ||= a("h1", { class: "admin-tasks__title" }, "Tasks", -1), s(b, {
					variant: "ghost",
					size: "sm",
					"left-icon": "refresh",
					loading: I.value,
					onClick: c[0] ||= (e) => W(!0)
				}, {
					default: _(() => [...c[9] ||= [o(" Refresh jobs ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				s(tt, {
					links: h(x).tasks.links,
					details: h(x).tasks.details
				}, {
					default: _(() => [...c[11] ||= [
						o(" Run the server’s maintenance work by hand. ", -1),
						a("strong", null, "Sync", -1),
						o(" tasks finish before the button stops spinning and report their numbers here; ", -1),
						a("strong", null, "queued", -1),
						o(" tasks are handed to the maintenance worker and appear in ", -1),
						a("strong", null, "Recent jobs", -1),
						o(" below. Firing a queued task that is already running does not start a second one. ", -1)
					]]),
					_: 1
				}, 8, ["links", "details"]),
				a("section", at, [
					c[20] ||= a("h2", {
						id: "tasks-library-heading",
						class: "admin-tasks__subtitle"
					}, "Library", -1),
					a("div", ot, [
						a("div", st, [
							a("h3", ct, m(P("dedupe-paths").label), 1),
							s(y, { tone: "info" }, {
								default: _(() => [...c[12] ||= [o("queued", -1)]]),
								_: 1
							}),
							s(y, { tone: "warning" }, {
								default: _(() => [...c[13] ||= [o("destructive", -1)]]),
								_: 1
							})
						]),
						a("p", lt, m(P("dedupe-paths").description), 1),
						a("fieldset", ut, [
							c[16] ||= a("legend", { class: "admin-tasks__legend" }, "Mode", -1),
							a("label", dt, [v(a("input", {
								"onUpdate:modelValue": c[1] ||= (e) => J.value = e,
								type: "radio",
								name: "dedupe-mode",
								value: "preview"
							}, null, 512), [[g, J.value]]), c[14] ||= a("span", null, "Dry run — report what would be merged, change nothing", -1)]),
							a("label", en, [v(a("input", {
								"onUpdate:modelValue": c[2] ||= (e) => J.value = e,
								type: "radio",
								name: "dedupe-mode",
								value: "apply"
							}, null, 512), [[g, J.value]]), c[15] ||= a("span", null, "Apply — permanently merge the duplicate rows", -1)])
						]),
						X.value ? (d(), i("p", tn, " Apply mode is armed: this run will delete duplicate media rows. ")) : (d(), i("p", nn, " Dry-run mode: nothing will be changed. ")),
						a("div", rn, [s(b, {
							variant: X.value ? "danger" : "solid",
							size: "sm",
							loading: k["dedupe-paths"],
							onClick: lo
						}, {
							default: _(() => [o(m(X.value ? "Merge duplicate paths (apply)" : "Merge duplicate paths (dry run)"), 1)]),
							_: 1
						}, 8, ["variant", "loading"])]),
						A["dedupe-paths"] ? (d(), i("p", {
							key: 2,
							class: u(["admin-tasks__feedback", $("dedupe-paths")]),
							role: "status"
						}, m(A["dedupe-paths"]?.text), 3)) : r("", !0)
					]),
					a("p", an, [
						c[18] ||= o(" There is no server endpoint that scans every library at once. Scans are started per library on the ", -1),
						s(l, { to: { name: "admin-libraries" } }, {
							default: _(() => [...c[17] ||= [o("Libraries", -1)]]),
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
				a("section", on, [
					c[29] ||= a("h2", {
						id: "tasks-stats-heading",
						class: "admin-tasks__subtitle"
					}, "Stats & health", -1),
					a("div", sn, [
						a("div", cn, [a("h3", ln, m(P("storage-snapshot").label), 1), s(y, { tone: "info" }, {
							default: _(() => [...c[21] ||= [o("queued", -1)]]),
							_: 1
						})]),
						a("p", un, m(P("storage-snapshot").description), 1),
						a("div", dn, [s(b, {
							variant: "solid",
							size: "sm",
							loading: k["storage-snapshot"],
							onClick: es
						}, {
							default: _(() => [...c[22] ||= [o(" Take storage snapshot ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["storage-snapshot"] ? (d(), i("p", {
							key: 0,
							class: u(["admin-tasks__feedback", $("storage-snapshot")]),
							role: "status"
						}, m(A["storage-snapshot"]?.text), 3)) : r("", !0)
					]),
					a("div", er, [
						a("div", tr, [
							a("h3", nr, m(P("cleanup-orphaned-stats").label), 1),
							s(y, { tone: "neutral" }, {
								default: _(() => [...c[23] ||= [o("sync", -1)]]),
								_: 1
							}),
							s(y, { tone: "warning" }, {
								default: _(() => [...c[24] ||= [o("destructive", -1)]]),
								_: 1
							})
						]),
						a("p", rr, m(P("cleanup-orphaned-stats").description), 1),
						a("div", ir, [s(b, {
							variant: "danger",
							size: "sm",
							loading: k["cleanup-orphaned-stats"],
							onClick: c[3] ||= (e) => Z.value = !0
						}, {
							default: _(() => [...c[25] ||= [o(" Clean up orphaned stats ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["cleanup-orphaned-stats"] ? (d(), i("p", {
							key: 0,
							class: u(["admin-tasks__feedback", $("cleanup-orphaned-stats")]),
							role: "status"
						}, m(A["cleanup-orphaned-stats"]?.text), 3)) : r("", !0)
					]),
					a("div", ar, [c[28] ||= a("div", { class: "admin-tasks__card-head" }, [a("h3", { class: "admin-tasks__card-title" }, "Recent jobs")], -1), I.value ? (d(), i("div", or, [s(de, {
						variant: "text",
						lines: 3
					})])) : F.value.length === 0 ? (d(), i(e, { key: 1 }, [L.value ? (d(), n(et, {
						key: 0,
						icon: "alert",
						title: S,
						description: L.value && L.value !== S ? L.value : void 0
					}, {
						actions: _(() => [s(b, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: c[4] ||= (e) => W(!0)
						}, {
							default: _(() => [...c[26] ||= [o("Retry jobs", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : (d(), i("p", sr, "No maintenance jobs yet."))], 64)) : (d(), i(e, { key: 2 }, [L.value ? (d(), i("p", cr, m(L.value), 1)) : r("", !0), a("div", lr, [a("table", ur, [c[27] ||= a("thead", null, [a("tr", null, [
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
								default: _(() => [o(m(e.status), 1)]),
								_: 2
							}, 1032, ["tone"])]),
							a("td", dr, m(e.queued_at ?? "—"), 1),
							a("td", ei, m(e.completed_at ?? "—"), 1),
							a("td", ti, m(e.error ?? ""), 1)
						]);
					}), 128))])])])], 64))])
				]),
				a("section", ni, [c[35] ||= a("h2", {
					id: "tasks-backup-heading",
					class: "admin-tasks__subtitle"
				}, "Backups", -1), a("div", ri, [
					a("div", ii, [c[31] ||= a("h3", { class: "admin-tasks__card-title" }, "Create a backup now", -1), s(y, { tone: "neutral" }, {
						default: _(() => [...c[30] ||= [o("sync", -1)]]),
						_: 1
					})]),
					c[34] ||= a("p", { class: "admin-tasks__desc" }, " Snapshot the database and settings immediately, outside the automatic schedule. ", -1),
					a("div", ai, [s(b, {
						variant: "solid",
						size: "sm",
						loading: k["backup-create"],
						onClick: is
					}, {
						default: _(() => [...c[32] ||= [o(" Create backup now ", -1)]]),
						_: 1
					}, 8, ["loading"]), s(l, {
						to: { name: "admin-backup" },
						class: "admin-tasks__link"
					}, {
						default: _(() => [...c[33] ||= [o(" Go to Backup ", -1)]]),
						_: 1
					})]),
					A["backup-create"] ? (d(), i("p", {
						key: 0,
						class: u(["admin-tasks__feedback", $("backup-create")]),
						role: "status"
					}, m(A["backup-create"]?.text), 3)) : r("", !0)
				])]),
				a("section", oi, [
					c[40] ||= a("h2", {
						id: "tasks-reapers-heading",
						class: "admin-tasks__subtitle"
					}, "Reapers", -1),
					a("div", si, [
						a("div", ci, [a("h3", li, m(P("reap-scan-jobs").label), 1), s(y, { tone: "neutral" }, {
							default: _(() => [...c[36] ||= [o("sync", -1)]]),
							_: 1
						})]),
						a("p", ui, m(P("reap-scan-jobs").description), 1),
						a("div", di, [s(b, {
							variant: "solid",
							size: "sm",
							loading: k["reap-scan-jobs"],
							onClick: ns
						}, {
							default: _(() => [...c[37] ||= [o(" Reap stale scan jobs ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["reap-scan-jobs"] ? (d(), i("p", {
							key: 0,
							class: u(["admin-tasks__feedback", $("reap-scan-jobs")]),
							role: "status"
						}, m(A["reap-scan-jobs"]?.text), 3)) : r("", !0)
					]),
					a("div", ea, [
						a("div", ta, [a("h3", na, m(P("reap-transcode-jobs").label), 1), s(y, { tone: "neutral" }, {
							default: _(() => [...c[38] ||= [o("sync", -1)]]),
							_: 1
						})]),
						a("p", ra, m(P("reap-transcode-jobs").description), 1),
						a("div", ia, [s(b, {
							variant: "solid",
							size: "sm",
							loading: k["reap-transcode-jobs"],
							onClick: rs
						}, {
							default: _(() => [...c[39] ||= [o(" Reap stale transcode jobs ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["reap-transcode-jobs"] ? (d(), i("p", {
							key: 0,
							class: u(["admin-tasks__feedback", $("reap-transcode-jobs")]),
							role: "status"
						}, m(A["reap-transcode-jobs"]?.text), 3)) : r("", !0)
					])
				]),
				a("section", aa, [c[44] ||= a("h2", {
					id: "tasks-plugins-heading",
					class: "admin-tasks__subtitle"
				}, "Plugins", -1), a("p", oa, [
					c[42] ||= o(" Checking for and applying plugin updates lives on the ", -1),
					s(l, { to: { name: "admin-plugins" } }, {
						default: _(() => [...c[41] ||= [o("Plugins", -1)]]),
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
				a("section", sa, [
					c[51] ||= a("h2", {
						id: "tasks-server-heading",
						class: "admin-tasks__subtitle"
					}, "Server", -1),
					a("div", ca, [
						c[46] ||= a("div", { class: "admin-tasks__card-head" }, [a("h3", { class: "admin-tasks__card-title" }, "Update status")], -1),
						c[47] ||= a("p", { class: "admin-tasks__desc" }, " The version check also runs in the background on the server. This triggers one check now; the reply carries the status persisted at response time, so an async transport's own result lands on the next trigger or the background poll. ", -1),
						a("div", la, [s(b, {
							variant: "solid",
							size: "sm",
							loading: k["update-status"],
							onClick: as
						}, {
							default: _(() => [...c[45] ||= [o(" Check for updates now ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						Q.value ? (d(), i("p", ua, " Running " + m(Q.value.currentVersion) + " · latest seen " + m(Q.value.latestVersion ?? "unknown"), 1)) : r("", !0),
						A["update-status"] ? (d(), i("p", {
							key: 1,
							class: u(["admin-tasks__feedback", $("update-status")]),
							role: "status"
						}, m(A["update-status"]?.text), 3)) : r("", !0)
					]),
					a("p", da, [
						c[49] ||= o(" Restarting the server is on the ", -1),
						s(l, { to: { name: "admin-settings" } }, {
							default: _(() => [...c[48] ||= [o("Settings", -1)]]),
							_: 1
						}),
						c[50] ||= o(" page, which already owns that control. ", -1)
					])
				]),
				s(ue, {
					"model-value": Z.value,
					title: "Clean up orphaned stats",
					size: "sm",
					"onUpdate:modelValue": c[6] ||= (e) => Z.value = !1
				}, {
					footer: _(() => [s(b, {
						variant: "ghost",
						size: "sm",
						onClick: c[5] ||= (e) => Z.value = !1
					}, {
						default: _(() => [...c[52] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(b, {
						variant: "danger",
						size: "sm",
						loading: k["cleanup-orphaned-stats"],
						onClick: ts
					}, {
						default: _(() => [...c[53] ||= [o(" Delete orphaned stats ", -1)]]),
						_: 1
					}, 8, ["loading"])]),
					default: _(() => [c[54] ||= a("p", null, [o(" This permanently deletes statistics rows whose media item no longer exists. It cannot be undone. "), a("strong", null, "Continue?")], -1)]),
					_: 1
				}, 8, ["model-value"]),
				s(ue, {
					"model-value": Y.value,
					title: "Apply duplicate-path merge",
					size: "sm",
					"onUpdate:modelValue": c[8] ||= (e) => Y.value = !1
				}, {
					footer: _(() => [s(b, {
						variant: "ghost",
						size: "sm",
						onClick: c[7] ||= (e) => Y.value = !1
					}, {
						default: _(() => [...c[55] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(b, {
						variant: "danger",
						size: "sm",
						loading: k["dedupe-paths"],
						onClick: uo
					}, {
						default: _(() => [...c[56] ||= [o(" Merge for real ", -1)]]),
						_: 1
					}, 8, ["loading"])]),
					default: _(() => [c[57] ||= a("p", null, [o(" Apply mode permanently merges duplicate media rows and deletes the losers. Run a dry run first if you have not. "), a("strong", null, "Continue?")], -1)]),
					_: 1
				}, 8, ["model-value"])
			]);
		};
	}
}), [["__scopeId", "data-v-8593281c"]]);
export { w as default };

//# sourceMappingURL=TasksPage-CIHshL0O.js.map