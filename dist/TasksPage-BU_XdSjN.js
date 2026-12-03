import { F as e, t } from "./client-CUJH-9ca.js";
import { t as n } from "./maintenance-BS5Aai9j.js";
import { t as r } from "./backup-Bnz4AyC3.js";
import { t as i } from "./updates-BeHLjuKU.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { t as a } from "./Badge-DFbUExY4.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { t as te } from "./Modal-DLTjSKBY.js";
import { t as ne } from "./Skeleton-D_aTkTGr.js";
import { t as re } from "./EmptyState-Cz57Fqfn.js";
import { t as ie } from "./PageHint-7S_d7nxC.js";
import { t as ae } from "./helpLinks-3xhEuW25.js";
import { f as s } from "./messages-Ca6dwCDv.js";
import { Fragment as c, computed as l, createBlock as oe, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, inject as se, normalizeClass as g, onBeforeUnmount as ce, onMounted as le, openBlock as _, reactive as ue, ref as v, renderList as de, resolveComponent as fe, toDisplayString as y, unref as b, vModelRadio as x, withCtx as S, withDirectives as C } from "vue";
// src/pages/admin/TasksPage.vue?vue&type=script&setup=true&lang.ts
var pe = { class: "admin-tasks" }, me = { class: "admin-tasks__head" }, he = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-library-heading"
}, ge = { class: "admin-tasks__card" }, _e = { class: "admin-tasks__card-head" }, ve = { class: "admin-tasks__card-title" }, ye = { class: "admin-tasks__desc" }, be = { class: "admin-tasks__modes" }, xe = { class: "admin-tasks__mode" }, Se = { class: "admin-tasks__mode" }, Ce = {
	key: 0,
	class: "admin-tasks__armed",
	role: "status"
}, we = {
	key: 1,
	class: "admin-tasks__safe",
	role: "status"
}, Te = { class: "admin-tasks__actions" }, Ee = { class: "admin-tasks__note" }, De = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-stats-heading"
}, Oe = { class: "admin-tasks__card" }, ke = { class: "admin-tasks__card-head" }, Ae = { class: "admin-tasks__card-title" }, je = { class: "admin-tasks__desc" }, Me = { class: "admin-tasks__actions" }, Ne = { class: "admin-tasks__card" }, Pe = { class: "admin-tasks__card-head" }, Fe = { class: "admin-tasks__card-title" }, Ie = { class: "admin-tasks__desc" }, Le = { class: "admin-tasks__actions" }, Re = { class: "admin-tasks__card" }, ze = {
	key: 0,
	class: "admin-tasks__skel"
}, Be = {
	key: 1,
	class: "admin-tasks__desc"
}, Ve = {
	key: 0,
	class: "admin-tasks__poll-failure",
	role: "alert"
}, He = { class: "admin__table-wrap" }, Ue = {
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
}, mt = { class: "admin-tasks__note" }, ht = 5e3, w = 3, gt = 1e4, T = /*#__PURE__*/ s(/* @__PURE__ */ h({
	__name: "TasksPage",
	props: { client: {} },
	setup(s) {
		let h = s, T = se("apiBase", ""), _t = l(() => typeof T == "string" ? T : T?.value ?? ""), E = h.client ?? new t({ baseUrl: _t.value }), D = new n(E), vt = new r(E), yt = new i(E), O = ee(), bt = [
			"dedupe-paths",
			"storage-snapshot",
			"cleanup-orphaned-stats",
			"reap-scan-jobs",
			"reap-transcode-jobs",
			"backup-create",
			"update-status"
		], k = ue(Object.fromEntries(bt.map((e) => [e, !1]))), A = ue(Object.fromEntries(bt.map((e) => [e, null])));
		function j(e, t) {
			A[e] = {
				tone: "success",
				text: t
			}, O.success(t);
		}
		function xt(e, t) {
			A[e] = {
				tone: "warning",
				text: t
			}, O.info(t);
		}
		function M(t, n, r) {
			let i = e(n, r);
			A[t] = {
				tone: "error",
				text: i
			}, O.error(i);
		}
		let St = {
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
		}, N = v([]);
		function P(e) {
			return N.value.find((t) => t.task === e) ?? St[e];
		}
		async function Ct() {
			try {
				N.value = await D.listTasks();
			} catch {
				N.value = [];
			}
		}
		let F = v([]), I = v(!0), L = v(null), R = null, z = 0, B = null;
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
				F.value = await D.listJobs({ limit: 20 }), z = 0, G();
			} catch (n) {
				L.value = e(n, "Failed to load maintenance jobs."), t || (z += 1);
			} finally {
				I.value = !1, L.value === null ? U() : (H(), V() && z < w && K());
			}
		}
		function G() {
			B !== null && (clearTimeout(B), B = null);
		}
		function K() {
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
		function q(e, t, n) {
			let r = Tt(t, n);
			wt(t.job), r.fresh ? j(e, r.text) : xt(e, r.text);
		}
		let J = v("preview"), Y = v(!1), X = l(() => J.value === "apply");
		async function Et() {
			k["dedupe-paths"] = !0;
			let e = X.value;
			try {
				q("dedupe-paths", await D.dedupePaths({ apply: e }), e ? "Merge duplicate paths (APPLY)" : "Merge duplicate paths (dry run)");
			} catch (e) {
				M("dedupe-paths", e, "Failed to start the duplicate-path merge.");
			} finally {
				k["dedupe-paths"] = !1;
			}
		}
		function Dt() {
			X.value ? Y.value = !0 : Et();
		}
		function Ot() {
			Y.value = !1, Et();
		}
		async function kt() {
			k["storage-snapshot"] = !0;
			try {
				q("storage-snapshot", await D.storageSnapshot(), "Storage snapshot");
			} catch (e) {
				M("storage-snapshot", e, "Failed to start the storage snapshot.");
			} finally {
				k["storage-snapshot"] = !1;
			}
		}
		let Z = v(!1);
		async function At() {
			Z.value = !1, k["cleanup-orphaned-stats"] = !0;
			try {
				let { data: e } = await D.cleanupOrphanedStats(), t = e.truncated ? ` The per-table cap of ${e.limit} was reached — run it again to continue.` : "";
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
				let { data: e } = await D.reapScanJobs(), t = e.floor_applied ? ` The requested age of ${e.requested_older_than_seconds}s was raised to the ${e.older_than_seconds}s minimum.` : "";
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
				let { data: e } = await D.reapTranscodeJobs();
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
		let Q = v(null);
		async function Pt() {
			k["update-status"] = !0;
			try {
				let e = await yt.check();
				Q.value = e, j("update-status", e.updateAvailable ? `Check dispatched. Update available: ${e.latestVersion ?? "unknown"} (running ${e.currentVersion}).` : `Check dispatched. Up to date on ${e.currentVersion}.`);
			} catch (e) {
				M("update-status", e, "Failed to trigger the update check.");
			} finally {
				k["update-status"] = !1;
			}
		}
		function $(e) {
			let t = A[e];
			return t === null ? "" : `admin-tasks__feedback--${t.tone}`;
		}
		function Ft(e) {
			return e === "completed" ? "success" : e === "failed" ? "error" : e === "running" ? "info" : "neutral";
		}
		function It() {
			document.hidden ? (H(), G()) : z === 0 ? U() : z < w && V() && K();
		}
		return le(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", It), Ct(), W();
		}), ce(() => {
			H(), G(), typeof document < "u" && document.removeEventListener("visibilitychange", It);
		}), (e, t) => {
			let n = fe("RouterLink");
			return _(), d("div", pe, [
				f("header", me, [t[10] ||= f("h1", { class: "admin-tasks__title" }, "Tasks", -1), m(o, {
					variant: "ghost",
					size: "sm",
					"left-icon": "refresh",
					loading: I.value,
					onClick: t[0] ||= (e) => W(!0)
				}, {
					default: S(() => [...t[9] ||= [p(" Refresh jobs ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				m(ie, {
					links: b(ae).tasks.links,
					details: b(ae).tasks.details
				}, {
					default: S(() => [...t[11] ||= [
						p(" Run the server’s maintenance work by hand. ", -1),
						f("strong", null, "Sync", -1),
						p(" tasks finish before the button stops spinning and report their numbers here; ", -1),
						f("strong", null, "queued", -1),
						p(" tasks are handed to the maintenance worker and appear in ", -1),
						f("strong", null, "Recent jobs", -1),
						p(" below. Firing a queued task that is already running does not start a second one. ", -1)
					]]),
					_: 1
				}, 8, ["links", "details"]),
				f("section", he, [
					t[20] ||= f("h2", {
						id: "tasks-library-heading",
						class: "admin-tasks__subtitle"
					}, "Library", -1),
					f("div", ge, [
						f("div", _e, [
							f("h3", ve, y(P("dedupe-paths").label), 1),
							m(a, { tone: "info" }, {
								default: S(() => [...t[12] ||= [p("queued", -1)]]),
								_: 1
							}),
							m(a, { tone: "warning" }, {
								default: S(() => [...t[13] ||= [p("destructive", -1)]]),
								_: 1
							})
						]),
						f("p", ye, y(P("dedupe-paths").description), 1),
						f("fieldset", be, [
							t[16] ||= f("legend", { class: "admin-tasks__legend" }, "Mode", -1),
							f("label", xe, [C(f("input", {
								"onUpdate:modelValue": t[1] ||= (e) => J.value = e,
								type: "radio",
								name: "dedupe-mode",
								value: "preview"
							}, null, 512), [[x, J.value]]), t[14] ||= f("span", null, "Dry run — report what would be merged, change nothing", -1)]),
							f("label", Se, [C(f("input", {
								"onUpdate:modelValue": t[2] ||= (e) => J.value = e,
								type: "radio",
								name: "dedupe-mode",
								value: "apply"
							}, null, 512), [[x, J.value]]), t[15] ||= f("span", null, "Apply — permanently merge the duplicate rows", -1)])
						]),
						X.value ? (_(), d("p", Ce, " Apply mode is armed: this run will delete duplicate media rows. ")) : (_(), d("p", we, " Dry-run mode: nothing will be changed. ")),
						f("div", Te, [m(o, {
							variant: X.value ? "danger" : "solid",
							size: "sm",
							loading: k["dedupe-paths"],
							onClick: Dt
						}, {
							default: S(() => [p(y(X.value ? "Merge duplicate paths (apply)" : "Merge duplicate paths (dry run)"), 1)]),
							_: 1
						}, 8, ["variant", "loading"])]),
						A["dedupe-paths"] ? (_(), d("p", {
							key: 2,
							class: g(["admin-tasks__feedback", $("dedupe-paths")]),
							role: "status"
						}, y(A["dedupe-paths"]?.text), 3)) : u("", !0)
					]),
					f("p", Ee, [
						t[18] ||= p(" There is no server endpoint that scans every library at once. Scans are started per library on the ", -1),
						m(n, { to: { name: "admin-libraries" } }, {
							default: S(() => [...t[17] ||= [p("Libraries", -1)]]),
							_: 1
						}),
						t[19] ||= p(" page. ", -1)
					])
				]),
				t[58] ||= f("section", {
					class: "admin-tasks__section",
					"aria-labelledby": "tasks-recommendations-heading"
				}, [f("h2", {
					id: "tasks-recommendations-heading",
					class: "admin-tasks__subtitle"
				}, "Recommendations"), f("p", { class: "admin-tasks__note" }, " There is no server endpoint that recomputes similarity across every item. Similarity is computed per item in the background as media is scanned, and recommendations are derived from those scores automatically. ")], -1),
				f("section", De, [
					t[29] ||= f("h2", {
						id: "tasks-stats-heading",
						class: "admin-tasks__subtitle"
					}, "Stats & health", -1),
					f("div", Oe, [
						f("div", ke, [f("h3", Ae, y(P("storage-snapshot").label), 1), m(a, { tone: "info" }, {
							default: S(() => [...t[21] ||= [p("queued", -1)]]),
							_: 1
						})]),
						f("p", je, y(P("storage-snapshot").description), 1),
						f("div", Me, [m(o, {
							variant: "solid",
							size: "sm",
							loading: k["storage-snapshot"],
							onClick: kt
						}, {
							default: S(() => [...t[22] ||= [p(" Take storage snapshot ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["storage-snapshot"] ? (_(), d("p", {
							key: 0,
							class: g(["admin-tasks__feedback", $("storage-snapshot")]),
							role: "status"
						}, y(A["storage-snapshot"]?.text), 3)) : u("", !0)
					]),
					f("div", Ne, [
						f("div", Pe, [
							f("h3", Fe, y(P("cleanup-orphaned-stats").label), 1),
							m(a, { tone: "neutral" }, {
								default: S(() => [...t[23] ||= [p("sync", -1)]]),
								_: 1
							}),
							m(a, { tone: "warning" }, {
								default: S(() => [...t[24] ||= [p("destructive", -1)]]),
								_: 1
							})
						]),
						f("p", Ie, y(P("cleanup-orphaned-stats").description), 1),
						f("div", Le, [m(o, {
							variant: "danger",
							size: "sm",
							loading: k["cleanup-orphaned-stats"],
							onClick: t[3] ||= (e) => Z.value = !0
						}, {
							default: S(() => [...t[25] ||= [p(" Clean up orphaned stats ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["cleanup-orphaned-stats"] ? (_(), d("p", {
							key: 0,
							class: g(["admin-tasks__feedback", $("cleanup-orphaned-stats")]),
							role: "status"
						}, y(A["cleanup-orphaned-stats"]?.text), 3)) : u("", !0)
					]),
					f("div", Re, [t[28] ||= f("div", { class: "admin-tasks__card-head" }, [f("h3", { class: "admin-tasks__card-title" }, "Recent jobs")], -1), I.value ? (_(), d("div", ze, [m(ne, {
						variant: "text",
						lines: 3
					})])) : F.value.length === 0 ? (_(), d(c, { key: 1 }, [L.value ? (_(), oe(re, {
						key: 0,
						icon: "alert",
						title: "Couldn’t load maintenance jobs",
						description: L.value
					}, {
						actions: S(() => [m(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[4] ||= (e) => W(!0)
						}, {
							default: S(() => [...t[26] ||= [p("Retry jobs", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : (_(), d("p", Be, "No maintenance jobs yet."))], 64)) : (_(), d(c, { key: 2 }, [L.value ? (_(), d("p", Ve, y(L.value), 1)) : u("", !0), f("div", He, [f("table", Ue, [t[27] ||= f("thead", null, [f("tr", null, [
						f("th", { scope: "col" }, "Task"),
						f("th", { scope: "col" }, "Status"),
						f("th", { scope: "col" }, "Queued"),
						f("th", { scope: "col" }, "Finished"),
						f("th", { scope: "col" }, "Error")
					])], -1), f("tbody", null, [(_(!0), d(c, null, de(F.value, (e) => (_(), d("tr", { key: e.id }, [
						f("td", null, y(e.task), 1),
						f("td", null, [m(a, { tone: Ft(e.status) }, {
							default: S(() => [p(y(e.status), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						f("td", We, y(e.queued_at ?? "—"), 1),
						f("td", Ge, y(e.completed_at ?? "—"), 1),
						f("td", Ke, y(e.error ?? ""), 1)
					]))), 128))])])])], 64))])
				]),
				f("section", qe, [t[35] ||= f("h2", {
					id: "tasks-backup-heading",
					class: "admin-tasks__subtitle"
				}, "Backups", -1), f("div", Je, [
					f("div", Ye, [t[31] ||= f("h3", { class: "admin-tasks__card-title" }, "Create a backup now", -1), m(a, { tone: "neutral" }, {
						default: S(() => [...t[30] ||= [p("sync", -1)]]),
						_: 1
					})]),
					t[34] ||= f("p", { class: "admin-tasks__desc" }, " Snapshot the database and settings immediately, outside the automatic schedule. ", -1),
					f("div", Xe, [m(o, {
						variant: "solid",
						size: "sm",
						loading: k["backup-create"],
						onClick: Nt
					}, {
						default: S(() => [...t[32] ||= [p(" Create backup now ", -1)]]),
						_: 1
					}, 8, ["loading"]), m(n, {
						to: { name: "admin-backup" },
						class: "admin-tasks__link"
					}, {
						default: S(() => [...t[33] ||= [p(" Go to Backup ", -1)]]),
						_: 1
					})]),
					A["backup-create"] ? (_(), d("p", {
						key: 0,
						class: g(["admin-tasks__feedback", $("backup-create")]),
						role: "status"
					}, y(A["backup-create"]?.text), 3)) : u("", !0)
				])]),
				f("section", Ze, [
					t[40] ||= f("h2", {
						id: "tasks-reapers-heading",
						class: "admin-tasks__subtitle"
					}, "Reapers", -1),
					f("div", Qe, [
						f("div", $e, [f("h3", et, y(P("reap-scan-jobs").label), 1), m(a, { tone: "neutral" }, {
							default: S(() => [...t[36] ||= [p("sync", -1)]]),
							_: 1
						})]),
						f("p", tt, y(P("reap-scan-jobs").description), 1),
						f("div", nt, [m(o, {
							variant: "solid",
							size: "sm",
							loading: k["reap-scan-jobs"],
							onClick: jt
						}, {
							default: S(() => [...t[37] ||= [p(" Reap stale scan jobs ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["reap-scan-jobs"] ? (_(), d("p", {
							key: 0,
							class: g(["admin-tasks__feedback", $("reap-scan-jobs")]),
							role: "status"
						}, y(A["reap-scan-jobs"]?.text), 3)) : u("", !0)
					]),
					f("div", rt, [
						f("div", it, [f("h3", at, y(P("reap-transcode-jobs").label), 1), m(a, { tone: "neutral" }, {
							default: S(() => [...t[38] ||= [p("sync", -1)]]),
							_: 1
						})]),
						f("p", ot, y(P("reap-transcode-jobs").description), 1),
						f("div", st, [m(o, {
							variant: "solid",
							size: "sm",
							loading: k["reap-transcode-jobs"],
							onClick: Mt
						}, {
							default: S(() => [...t[39] ||= [p(" Reap stale transcode jobs ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						A["reap-transcode-jobs"] ? (_(), d("p", {
							key: 0,
							class: g(["admin-tasks__feedback", $("reap-transcode-jobs")]),
							role: "status"
						}, y(A["reap-transcode-jobs"]?.text), 3)) : u("", !0)
					])
				]),
				f("section", ct, [t[44] ||= f("h2", {
					id: "tasks-plugins-heading",
					class: "admin-tasks__subtitle"
				}, "Plugins", -1), f("p", lt, [
					t[42] ||= p(" Checking for and applying plugin updates lives on the ", -1),
					m(n, { to: { name: "admin-plugins" } }, {
						default: S(() => [...t[41] ||= [p("Plugins", -1)]]),
						_: 1
					}),
					t[43] ||= p(" page, which already owns the per-plugin update list and the catalogue pin. ", -1)
				])]),
				t[59] ||= f("section", {
					class: "admin-tasks__section",
					"aria-labelledby": "tasks-newsletter-heading"
				}, [f("h2", {
					id: "tasks-newsletter-heading",
					class: "admin-tasks__subtitle"
				}, "Newsletter"), f("p", { class: "admin-tasks__note" }, " There is no server endpoint that sends the newsletter immediately. It is sent on the server's weekly schedule, configured in the server settings. ")], -1),
				f("section", ut, [
					t[51] ||= f("h2", {
						id: "tasks-server-heading",
						class: "admin-tasks__subtitle"
					}, "Server", -1),
					f("div", dt, [
						t[46] ||= f("div", { class: "admin-tasks__card-head" }, [f("h3", { class: "admin-tasks__card-title" }, "Update status")], -1),
						t[47] ||= f("p", { class: "admin-tasks__desc" }, " The version check also runs in the background on the server. This triggers one check now; the reply carries the status persisted at response time, so an async transport's own result lands on the next trigger or the background poll. ", -1),
						f("div", ft, [m(o, {
							variant: "solid",
							size: "sm",
							loading: k["update-status"],
							onClick: Pt
						}, {
							default: S(() => [...t[45] ||= [p(" Check for updates now ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						Q.value ? (_(), d("p", pt, " Running " + y(Q.value.currentVersion) + " · latest seen " + y(Q.value.latestVersion ?? "unknown"), 1)) : u("", !0),
						A["update-status"] ? (_(), d("p", {
							key: 1,
							class: g(["admin-tasks__feedback", $("update-status")]),
							role: "status"
						}, y(A["update-status"]?.text), 3)) : u("", !0)
					]),
					f("p", mt, [
						t[49] ||= p(" Restarting the server is on the ", -1),
						m(n, { to: { name: "admin-settings" } }, {
							default: S(() => [...t[48] ||= [p("Settings", -1)]]),
							_: 1
						}),
						t[50] ||= p(" page, which already owns that control. ", -1)
					])
				]),
				m(te, {
					"model-value": Z.value,
					title: "Clean up orphaned stats",
					size: "sm",
					"onUpdate:modelValue": t[6] ||= (e) => Z.value = !1
				}, {
					footer: S(() => [m(o, {
						variant: "ghost",
						size: "sm",
						onClick: t[5] ||= (e) => Z.value = !1
					}, {
						default: S(() => [...t[52] ||= [p("Cancel", -1)]]),
						_: 1
					}), m(o, {
						variant: "danger",
						size: "sm",
						loading: k["cleanup-orphaned-stats"],
						onClick: At
					}, {
						default: S(() => [...t[53] ||= [p(" Delete orphaned stats ", -1)]]),
						_: 1
					}, 8, ["loading"])]),
					default: S(() => [t[54] ||= f("p", null, [p(" This permanently deletes statistics rows whose media item no longer exists. It cannot be undone. "), f("strong", null, "Continue?")], -1)]),
					_: 1
				}, 8, ["model-value"]),
				m(te, {
					"model-value": Y.value,
					title: "Apply duplicate-path merge",
					size: "sm",
					"onUpdate:modelValue": t[8] ||= (e) => Y.value = !1
				}, {
					footer: S(() => [m(o, {
						variant: "ghost",
						size: "sm",
						onClick: t[7] ||= (e) => Y.value = !1
					}, {
						default: S(() => [...t[55] ||= [p("Cancel", -1)]]),
						_: 1
					}), m(o, {
						variant: "danger",
						size: "sm",
						loading: k["dedupe-paths"],
						onClick: Ot
					}, {
						default: S(() => [...t[56] ||= [p(" Merge for real ", -1)]]),
						_: 1
					}, 8, ["loading"])]),
					default: S(() => [t[57] ||= f("p", null, [p(" Apply mode permanently merges duplicate media rows and deletes the losers. Run a dry run first if you have not. "), f("strong", null, "Continue?")], -1)]),
					_: 1
				}, 8, ["model-value"])
			]);
		};
	}
}), [["__scopeId", "data-v-949e6031"]]);
export { T as default };

//# sourceMappingURL=TasksPage-BU_XdSjN.js.map