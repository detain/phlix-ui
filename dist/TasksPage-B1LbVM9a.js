import { t as e } from "./client-Bt3HbM1L.js";
import { t } from "./maintenance-BM9bfAIE.js";
import { t as n } from "./backup-CTGNCQQc.js";
import { t as r } from "./updates-CeWMGPby.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { r as i } from "./wireErrors-Bk26I41o.js";
import { t as a } from "./Badge-DMKatuAb.js";
import { t as o } from "./Button-CwZhd4pO.js";
import { t as s } from "./Modal-DysoVuB0.js";
import { t as te } from "./Skeleton-BA2JbByw.js";
import { t as ne } from "./EmptyState-CSOPsLyB.js";
import { t as re } from "./PageHint-vrWPQg0_.js";
import { t as c } from "./helpLinks-BiOTyPos.js";
import { f as l } from "./messages-otwvvF1J.js";
import { Fragment as u, computed as ie, createBlock as ae, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as oe, inject as se, normalizeClass as g, onBeforeUnmount as ce, onMounted as le, openBlock as _, reactive as v, ref as y, renderList as ue, resolveComponent as de, toDisplayString as b, unref as x, vModelRadio as S, withCtx as C, withDirectives as w } from "vue";
// src/pages/admin/TasksPage.vue?vue&type=script&setup=true&lang.ts
var fe = { class: "admin-tasks" }, pe = { class: "admin-tasks__head" }, me = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-library-heading"
}, he = { class: "admin-tasks__card" }, ge = { class: "admin-tasks__card-head" }, _e = { class: "admin-tasks__card-title" }, ve = { class: "admin-tasks__desc" }, ye = { class: "admin-tasks__modes" }, be = { class: "admin-tasks__mode" }, xe = { class: "admin-tasks__mode" }, Se = {
	key: 0,
	class: "admin-tasks__armed",
	role: "status"
}, Ce = {
	key: 1,
	class: "admin-tasks__safe",
	role: "status"
}, we = { class: "admin-tasks__actions" }, Te = { class: "admin-tasks__note" }, Ee = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-stats-heading"
}, De = { class: "admin-tasks__card" }, Oe = { class: "admin-tasks__card-head" }, ke = { class: "admin-tasks__card-title" }, Ae = { class: "admin-tasks__desc" }, je = { class: "admin-tasks__actions" }, Me = { class: "admin-tasks__card" }, Ne = { class: "admin-tasks__card-head" }, Pe = { class: "admin-tasks__card-title" }, Fe = { class: "admin-tasks__desc" }, Ie = { class: "admin-tasks__actions" }, Le = { class: "admin-tasks__card" }, Re = {
	key: 0,
	class: "admin-tasks__skel"
}, ze = {
	key: 1,
	class: "admin-tasks__desc"
}, Be = {
	key: 0,
	class: "admin-tasks__poll-failure",
	role: "alert"
}, Ve = { class: "admin__table-wrap" }, He = {
	class: "admin-tasks__table",
	"aria-label": "Recent maintenance jobs"
}, Ue = { class: "admin-tasks__date" }, We = { class: "admin-tasks__date" }, Ge = { class: "admin-tasks__err" }, Ke = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-backup-heading"
}, qe = { class: "admin-tasks__card" }, Je = { class: "admin-tasks__card-head" }, Ye = { class: "admin-tasks__actions" }, Xe = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-reapers-heading"
}, Ze = { class: "admin-tasks__card" }, Qe = { class: "admin-tasks__card-head" }, $e = { class: "admin-tasks__card-title" }, et = { class: "admin-tasks__desc" }, tt = { class: "admin-tasks__actions" }, nt = { class: "admin-tasks__card" }, rt = { class: "admin-tasks__card-head" }, it = { class: "admin-tasks__card-title" }, at = { class: "admin-tasks__desc" }, ot = { class: "admin-tasks__actions" }, st = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-plugins-heading"
}, ct = { class: "admin-tasks__note" }, lt = {
	class: "admin-tasks__section",
	"aria-labelledby": "tasks-server-heading"
}, ut = { class: "admin-tasks__card" }, dt = { class: "admin-tasks__actions" }, ft = {
	key: 0,
	class: "admin-tasks__desc"
}, pt = { class: "admin-tasks__note" }, T = "Couldn’t load maintenance jobs", mt = 5e3, E = 3, ht = 1e4, D = /*#__PURE__*/ l(/* @__PURE__ */ oe({
	__name: "TasksPage",
	props: { client: {} },
	setup(l) {
		let oe = l, D = se("apiBase", ""), gt = se("phlixConfig", null), _t = ie(() => typeof D == "string" ? D : D?.value ?? ""), O = oe.client ?? new e({ baseUrl: _t.value }), k = new t(O), vt = new n(O), yt = new r(O), A = ee(), bt = [
			"dedupe-paths",
			"storage-snapshot",
			"cleanup-orphaned-stats",
			"reap-scan-jobs",
			"reap-transcode-jobs",
			"backup-create",
			"update-status"
		], j = v(Object.fromEntries(bt.map((e) => [e, !1]))), M = v(Object.fromEntries(bt.map((e) => [e, null])));
		function N(e, t) {
			M[e] = {
				tone: "success",
				text: t
			}, A.success(t);
		}
		function xt(e, t) {
			M[e] = {
				tone: "warning",
				text: t
			}, A.info(t);
		}
		function P(e, t, n) {
			let r = i(t, n, gt?.locale);
			M[e] = {
				tone: "error",
				text: r
			}, A.error(r);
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
		}, F = y([]);
		function I(e) {
			return F.value.find((t) => t.task === e) ?? St[e];
		}
		async function Ct() {
			try {
				F.value = await k.listTasks();
			} catch {
				F.value = [];
			}
		}
		let L = y([]), R = y(!0), z = y(null), B = null, V = 0, H = null;
		function U() {
			return L.value.some((e) => e.status === "queued" || e.status === "running");
		}
		function W() {
			B !== null && (clearInterval(B), B = null);
		}
		function G() {
			U() ? B === null && (B = setInterval(() => {
				K();
			}, mt)) : W();
		}
		async function K(e = !1) {
			z.value = null;
			try {
				L.value = await k.listJobs({ limit: 20 }), V = 0, q();
			} catch (t) {
				z.value = i(t, T, gt?.locale), e || (V += 1);
			} finally {
				R.value = !1, z.value === null ? G() : (W(), U() && V < E && wt());
			}
		}
		function q() {
			H !== null && (clearTimeout(H), H = null);
		}
		function wt() {
			H === null && (H = setTimeout(() => {
				H = null, K();
			}, ht));
		}
		function Tt(e) {
			e && (L.value = [e, ...L.value.filter((t) => t.id !== e.id)], G());
		}
		function Et(e, t) {
			let n = e.job?.id ?? "unknown";
			return e.created ? {
				fresh: !0,
				text: `${t}: queued a new run (job ${n}).`
			} : {
				fresh: !1,
				text: `${t}: already running — showing the existing job (${n}).`
			};
		}
		function Dt(e, t, n) {
			let r = Et(t, n);
			Tt(t.job), r.fresh ? N(e, r.text) : xt(e, r.text);
		}
		let J = y("preview"), Y = y(!1), X = ie(() => J.value === "apply");
		async function Ot() {
			j["dedupe-paths"] = !0;
			let e = X.value;
			try {
				Dt("dedupe-paths", await k.dedupePaths({ apply: e }), e ? "Merge duplicate paths (APPLY)" : "Merge duplicate paths (dry run)");
			} catch (e) {
				P("dedupe-paths", e, "Couldn’t start the duplicate-path merge.");
			} finally {
				j["dedupe-paths"] = !1;
			}
		}
		function kt() {
			X.value ? Y.value = !0 : Ot();
		}
		function At() {
			Y.value = !1, Ot();
		}
		async function jt() {
			j["storage-snapshot"] = !0;
			try {
				Dt("storage-snapshot", await k.storageSnapshot(), "Storage snapshot");
			} catch (e) {
				P("storage-snapshot", e, "Couldn’t start the storage snapshot.");
			} finally {
				j["storage-snapshot"] = !1;
			}
		}
		let Z = y(!1);
		async function Mt() {
			Z.value = !1, j["cleanup-orphaned-stats"] = !0;
			try {
				let { data: e } = await k.cleanupOrphanedStats(), t = e.truncated ? ` The per-table cap of ${e.limit} was reached — run it again to continue.` : "";
				N("cleanup-orphaned-stats", `Deleted ${e.total} orphaned statistics rows.${t}`);
			} catch (e) {
				P("cleanup-orphaned-stats", e, "Couldn’t clean up orphaned statistics.");
			} finally {
				j["cleanup-orphaned-stats"] = !1;
			}
		}
		async function Nt() {
			j["reap-scan-jobs"] = !0;
			try {
				let { data: e } = await k.reapScanJobs(), t = e.floor_applied ? ` The requested age of ${e.requested_older_than_seconds}s was raised to the ${e.older_than_seconds}s minimum.` : "";
				N("reap-scan-jobs", `Reaped ${e.reaped} stale scan jobs.${t}`);
			} catch (e) {
				P("reap-scan-jobs", e, "Couldn’t reap stale scan jobs.");
			} finally {
				j["reap-scan-jobs"] = !1;
			}
		}
		async function Pt() {
			j["reap-transcode-jobs"] = !0;
			try {
				let { data: e } = await k.reapTranscodeJobs();
				N("reap-transcode-jobs", `Reaped ${e.reaped} stale transcode jobs.`);
			} catch (e) {
				P("reap-transcode-jobs", e, "Couldn’t reap stale transcode jobs.");
			} finally {
				j["reap-transcode-jobs"] = !1;
			}
		}
		async function Ft() {
			j["backup-create"] = !0;
			try {
				N("backup-create", (await vt.create({})).message || "Backup created.");
			} catch (e) {
				P("backup-create", e, "Couldn’t create a backup.");
			} finally {
				j["backup-create"] = !1;
			}
		}
		let Q = y(null);
		async function It() {
			j["update-status"] = !0;
			try {
				let e = await yt.check();
				Q.value = e, N("update-status", e.updateAvailable ? `Check dispatched. Update available: ${e.latestVersion ?? "unknown"} (running ${e.currentVersion}).` : `Check dispatched. Up to date on ${e.currentVersion}.`);
			} catch (e) {
				P("update-status", e, "Couldn’t trigger the update check.");
			} finally {
				j["update-status"] = !1;
			}
		}
		function $(e) {
			let t = M[e];
			return t === null ? "" : `admin-tasks__feedback--${t.tone}`;
		}
		function Lt(e) {
			return e === "completed" ? "success" : e === "failed" ? "error" : e === "running" ? "info" : "neutral";
		}
		function Rt() {
			document.hidden ? (W(), q()) : V === 0 ? G() : V < E && U() && wt();
		}
		return le(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", Rt), Ct(), K();
		}), ce(() => {
			W(), q(), typeof document < "u" && document.removeEventListener("visibilitychange", Rt);
		}), (e, t) => {
			let n = de("RouterLink");
			return _(), f("div", fe, [
				p("header", pe, [t[10] ||= p("h1", { class: "admin-tasks__title" }, "Tasks", -1), h(o, {
					variant: "ghost",
					size: "sm",
					"left-icon": "refresh",
					loading: R.value,
					onClick: t[0] ||= (e) => K(!0)
				}, {
					default: C(() => [...t[9] ||= [m(" Refresh jobs ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				h(re, {
					links: x(c).tasks.links,
					details: x(c).tasks.details
				}, {
					default: C(() => [...t[11] ||= [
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
				p("section", me, [
					t[20] ||= p("h2", {
						id: "tasks-library-heading",
						class: "admin-tasks__subtitle"
					}, "Library", -1),
					p("div", he, [
						p("div", ge, [
							p("h3", _e, b(I("dedupe-paths").label), 1),
							h(a, { tone: "info" }, {
								default: C(() => [...t[12] ||= [m("queued", -1)]]),
								_: 1
							}),
							h(a, { tone: "warning" }, {
								default: C(() => [...t[13] ||= [m("destructive", -1)]]),
								_: 1
							})
						]),
						p("p", ve, b(I("dedupe-paths").description), 1),
						p("fieldset", ye, [
							t[16] ||= p("legend", { class: "admin-tasks__legend" }, "Mode", -1),
							p("label", be, [w(p("input", {
								"onUpdate:modelValue": t[1] ||= (e) => J.value = e,
								type: "radio",
								name: "dedupe-mode",
								value: "preview"
							}, null, 512), [[S, J.value]]), t[14] ||= p("span", null, "Dry run — report what would be merged, change nothing", -1)]),
							p("label", xe, [w(p("input", {
								"onUpdate:modelValue": t[2] ||= (e) => J.value = e,
								type: "radio",
								name: "dedupe-mode",
								value: "apply"
							}, null, 512), [[S, J.value]]), t[15] ||= p("span", null, "Apply — permanently merge the duplicate rows", -1)])
						]),
						X.value ? (_(), f("p", Se, " Apply mode is armed: this run will delete duplicate media rows. ")) : (_(), f("p", Ce, " Dry-run mode: nothing will be changed. ")),
						p("div", we, [h(o, {
							variant: X.value ? "danger" : "solid",
							size: "sm",
							loading: j["dedupe-paths"],
							onClick: kt
						}, {
							default: C(() => [m(b(X.value ? "Merge duplicate paths (apply)" : "Merge duplicate paths (dry run)"), 1)]),
							_: 1
						}, 8, ["variant", "loading"])]),
						M["dedupe-paths"] ? (_(), f("p", {
							key: 2,
							class: g(["admin-tasks__feedback", $("dedupe-paths")]),
							role: "status"
						}, b(M["dedupe-paths"]?.text), 3)) : d("", !0)
					]),
					p("p", Te, [
						t[18] ||= m(" There is no server endpoint that scans every library at once. Scans are started per library on the ", -1),
						h(n, { to: { name: "admin-libraries" } }, {
							default: C(() => [...t[17] ||= [m("Libraries", -1)]]),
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
				p("section", Ee, [
					t[29] ||= p("h2", {
						id: "tasks-stats-heading",
						class: "admin-tasks__subtitle"
					}, "Stats & health", -1),
					p("div", De, [
						p("div", Oe, [p("h3", ke, b(I("storage-snapshot").label), 1), h(a, { tone: "info" }, {
							default: C(() => [...t[21] ||= [m("queued", -1)]]),
							_: 1
						})]),
						p("p", Ae, b(I("storage-snapshot").description), 1),
						p("div", je, [h(o, {
							variant: "solid",
							size: "sm",
							loading: j["storage-snapshot"],
							onClick: jt
						}, {
							default: C(() => [...t[22] ||= [m(" Take storage snapshot ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						M["storage-snapshot"] ? (_(), f("p", {
							key: 0,
							class: g(["admin-tasks__feedback", $("storage-snapshot")]),
							role: "status"
						}, b(M["storage-snapshot"]?.text), 3)) : d("", !0)
					]),
					p("div", Me, [
						p("div", Ne, [
							p("h3", Pe, b(I("cleanup-orphaned-stats").label), 1),
							h(a, { tone: "neutral" }, {
								default: C(() => [...t[23] ||= [m("sync", -1)]]),
								_: 1
							}),
							h(a, { tone: "warning" }, {
								default: C(() => [...t[24] ||= [m("destructive", -1)]]),
								_: 1
							})
						]),
						p("p", Fe, b(I("cleanup-orphaned-stats").description), 1),
						p("div", Ie, [h(o, {
							variant: "danger",
							size: "sm",
							loading: j["cleanup-orphaned-stats"],
							onClick: t[3] ||= (e) => Z.value = !0
						}, {
							default: C(() => [...t[25] ||= [m(" Clean up orphaned stats ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						M["cleanup-orphaned-stats"] ? (_(), f("p", {
							key: 0,
							class: g(["admin-tasks__feedback", $("cleanup-orphaned-stats")]),
							role: "status"
						}, b(M["cleanup-orphaned-stats"]?.text), 3)) : d("", !0)
					]),
					p("div", Le, [t[28] ||= p("div", { class: "admin-tasks__card-head" }, [p("h3", { class: "admin-tasks__card-title" }, "Recent jobs")], -1), R.value ? (_(), f("div", Re, [h(te, {
						variant: "text",
						lines: 3
					})])) : L.value.length === 0 ? (_(), f(u, { key: 1 }, [z.value ? (_(), ae(ne, {
						key: 0,
						icon: "alert",
						title: T,
						description: z.value && z.value !== T ? z.value : void 0
					}, {
						actions: C(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[4] ||= (e) => K(!0)
						}, {
							default: C(() => [...t[26] ||= [m("Retry jobs", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : (_(), f("p", ze, "No maintenance jobs yet."))], 64)) : (_(), f(u, { key: 2 }, [z.value ? (_(), f("p", Be, b(z.value), 1)) : d("", !0), p("div", Ve, [p("table", He, [t[27] ||= p("thead", null, [p("tr", null, [
						p("th", { scope: "col" }, "Task"),
						p("th", { scope: "col" }, "Status"),
						p("th", { scope: "col" }, "Queued"),
						p("th", { scope: "col" }, "Finished"),
						p("th", { scope: "col" }, "Error")
					])], -1), p("tbody", null, [(_(!0), f(u, null, ue(L.value, (e) => (_(), f("tr", { key: e.id }, [
						p("td", null, b(e.task), 1),
						p("td", null, [h(a, { tone: Lt(e.status) }, {
							default: C(() => [m(b(e.status), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						p("td", Ue, b(e.queued_at ?? "—"), 1),
						p("td", We, b(e.completed_at ?? "—"), 1),
						p("td", Ge, b(e.error ?? ""), 1)
					]))), 128))])])])], 64))])
				]),
				p("section", Ke, [t[35] ||= p("h2", {
					id: "tasks-backup-heading",
					class: "admin-tasks__subtitle"
				}, "Backups", -1), p("div", qe, [
					p("div", Je, [t[31] ||= p("h3", { class: "admin-tasks__card-title" }, "Create a backup now", -1), h(a, { tone: "neutral" }, {
						default: C(() => [...t[30] ||= [m("sync", -1)]]),
						_: 1
					})]),
					t[34] ||= p("p", { class: "admin-tasks__desc" }, " Snapshot the database and settings immediately, outside the automatic schedule. ", -1),
					p("div", Ye, [h(o, {
						variant: "solid",
						size: "sm",
						loading: j["backup-create"],
						onClick: Ft
					}, {
						default: C(() => [...t[32] ||= [m(" Create backup now ", -1)]]),
						_: 1
					}, 8, ["loading"]), h(n, {
						to: { name: "admin-backup" },
						class: "admin-tasks__link"
					}, {
						default: C(() => [...t[33] ||= [m(" Go to Backup ", -1)]]),
						_: 1
					})]),
					M["backup-create"] ? (_(), f("p", {
						key: 0,
						class: g(["admin-tasks__feedback", $("backup-create")]),
						role: "status"
					}, b(M["backup-create"]?.text), 3)) : d("", !0)
				])]),
				p("section", Xe, [
					t[40] ||= p("h2", {
						id: "tasks-reapers-heading",
						class: "admin-tasks__subtitle"
					}, "Reapers", -1),
					p("div", Ze, [
						p("div", Qe, [p("h3", $e, b(I("reap-scan-jobs").label), 1), h(a, { tone: "neutral" }, {
							default: C(() => [...t[36] ||= [m("sync", -1)]]),
							_: 1
						})]),
						p("p", et, b(I("reap-scan-jobs").description), 1),
						p("div", tt, [h(o, {
							variant: "solid",
							size: "sm",
							loading: j["reap-scan-jobs"],
							onClick: Nt
						}, {
							default: C(() => [...t[37] ||= [m(" Reap stale scan jobs ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						M["reap-scan-jobs"] ? (_(), f("p", {
							key: 0,
							class: g(["admin-tasks__feedback", $("reap-scan-jobs")]),
							role: "status"
						}, b(M["reap-scan-jobs"]?.text), 3)) : d("", !0)
					]),
					p("div", nt, [
						p("div", rt, [p("h3", it, b(I("reap-transcode-jobs").label), 1), h(a, { tone: "neutral" }, {
							default: C(() => [...t[38] ||= [m("sync", -1)]]),
							_: 1
						})]),
						p("p", at, b(I("reap-transcode-jobs").description), 1),
						p("div", ot, [h(o, {
							variant: "solid",
							size: "sm",
							loading: j["reap-transcode-jobs"],
							onClick: Pt
						}, {
							default: C(() => [...t[39] ||= [m(" Reap stale transcode jobs ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						M["reap-transcode-jobs"] ? (_(), f("p", {
							key: 0,
							class: g(["admin-tasks__feedback", $("reap-transcode-jobs")]),
							role: "status"
						}, b(M["reap-transcode-jobs"]?.text), 3)) : d("", !0)
					])
				]),
				p("section", st, [t[44] ||= p("h2", {
					id: "tasks-plugins-heading",
					class: "admin-tasks__subtitle"
				}, "Plugins", -1), p("p", ct, [
					t[42] ||= m(" Checking for and applying plugin updates lives on the ", -1),
					h(n, { to: { name: "admin-plugins" } }, {
						default: C(() => [...t[41] ||= [m("Plugins", -1)]]),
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
				p("section", lt, [
					t[51] ||= p("h2", {
						id: "tasks-server-heading",
						class: "admin-tasks__subtitle"
					}, "Server", -1),
					p("div", ut, [
						t[46] ||= p("div", { class: "admin-tasks__card-head" }, [p("h3", { class: "admin-tasks__card-title" }, "Update status")], -1),
						t[47] ||= p("p", { class: "admin-tasks__desc" }, " The version check also runs in the background on the server. This triggers one check now; the reply carries the status persisted at response time, so an async transport's own result lands on the next trigger or the background poll. ", -1),
						p("div", dt, [h(o, {
							variant: "solid",
							size: "sm",
							loading: j["update-status"],
							onClick: It
						}, {
							default: C(() => [...t[45] ||= [m(" Check for updates now ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						Q.value ? (_(), f("p", ft, " Running " + b(Q.value.currentVersion) + " · latest seen " + b(Q.value.latestVersion ?? "unknown"), 1)) : d("", !0),
						M["update-status"] ? (_(), f("p", {
							key: 1,
							class: g(["admin-tasks__feedback", $("update-status")]),
							role: "status"
						}, b(M["update-status"]?.text), 3)) : d("", !0)
					]),
					p("p", pt, [
						t[49] ||= m(" Restarting the server is on the ", -1),
						h(n, { to: { name: "admin-settings" } }, {
							default: C(() => [...t[48] ||= [m("Settings", -1)]]),
							_: 1
						}),
						t[50] ||= m(" page, which already owns that control. ", -1)
					])
				]),
				h(s, {
					"model-value": Z.value,
					title: "Clean up orphaned stats",
					size: "sm",
					"onUpdate:modelValue": t[6] ||= (e) => Z.value = !1
				}, {
					footer: C(() => [h(o, {
						variant: "ghost",
						size: "sm",
						onClick: t[5] ||= (e) => Z.value = !1
					}, {
						default: C(() => [...t[52] ||= [m("Cancel", -1)]]),
						_: 1
					}), h(o, {
						variant: "danger",
						size: "sm",
						loading: j["cleanup-orphaned-stats"],
						onClick: Mt
					}, {
						default: C(() => [...t[53] ||= [m(" Delete orphaned stats ", -1)]]),
						_: 1
					}, 8, ["loading"])]),
					default: C(() => [t[54] ||= p("p", null, [m(" This permanently deletes statistics rows whose media item no longer exists. It cannot be undone. "), p("strong", null, "Continue?")], -1)]),
					_: 1
				}, 8, ["model-value"]),
				h(s, {
					"model-value": Y.value,
					title: "Apply duplicate-path merge",
					size: "sm",
					"onUpdate:modelValue": t[8] ||= (e) => Y.value = !1
				}, {
					footer: C(() => [h(o, {
						variant: "ghost",
						size: "sm",
						onClick: t[7] ||= (e) => Y.value = !1
					}, {
						default: C(() => [...t[55] ||= [m("Cancel", -1)]]),
						_: 1
					}), h(o, {
						variant: "danger",
						size: "sm",
						loading: j["dedupe-paths"],
						onClick: At
					}, {
						default: C(() => [...t[56] ||= [m(" Merge for real ", -1)]]),
						_: 1
					}, 8, ["loading"])]),
					default: C(() => [t[57] ||= p("p", null, [m(" Apply mode permanently merges duplicate media rows and deletes the losers. Run a dry run first if you have not. "), p("strong", null, "Continue?")], -1)]),
					_: 1
				}, 8, ["model-value"])
			]);
		};
	}
}), [["__scopeId", "data-v-8593281c"]]);
export { D as default };

//# sourceMappingURL=TasksPage-B1LbVM9a.js.map