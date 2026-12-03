import { t as e } from "./client-CeOWigCl.js";
import { t } from "./maintenance-Bbwdn47U.js";
import { t as n } from "./backup-BUtsyHSK.js";
import { t as r } from "./updates-BXf3xk4u.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { r as i } from "./wireErrors-D3U4fL0a.js";
import { t as a } from "./Badge-Ig175Oq8.js";
import { t as o } from "./Button-BL2R8l_1.js";
import { t as s } from "./Modal-riQDi8kI.js";
import { t as te } from "./Skeleton-DZ88oZf2.js";
import { t as ne } from "./EmptyState-Bb6NljWZ.js";
import { t as re } from "./PageHint-C5JRxIfZ.js";
import { t as c } from "./helpLinks-3xhEuW25.js";
import { f as ie } from "./messages-DJWXoUr6.js";
import { Fragment as l, computed as u, createBlock as ae, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, inject as _, normalizeClass as v, onBeforeUnmount as oe, onMounted as se, openBlock as y, reactive as b, ref as x, renderList as ce, resolveComponent as le, toDisplayString as S, unref as C, vModelRadio as ue, withCtx as w, withDirectives as de } from "vue";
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
}, pt = { class: "admin-tasks__note" }, mt = 5e3, T = 3, ht = 1e4, E = /*#__PURE__*/ ie(/* @__PURE__ */ g({
	__name: "TasksPage",
	props: { client: {} },
	setup(ie) {
		let g = ie, E = _("apiBase", ""), D = _("phlixConfig", null), gt = u(() => typeof E == "string" ? E : E?.value ?? ""), O = g.client ?? new e({ baseUrl: gt.value }), k = new t(O), _t = new n(O), vt = new r(O), A = ee(), yt = [
			"dedupe-paths",
			"storage-snapshot",
			"cleanup-orphaned-stats",
			"reap-scan-jobs",
			"reap-transcode-jobs",
			"backup-create",
			"update-status"
		], j = b(Object.fromEntries(yt.map((e) => [e, !1]))), M = b(Object.fromEntries(yt.map((e) => [e, null])));
		function N(e, t) {
			M[e] = {
				tone: "success",
				text: t
			}, A.success(t);
		}
		function bt(e, t) {
			M[e] = {
				tone: "warning",
				text: t
			}, A.info(t);
		}
		function P(e, t, n) {
			let r = i(t, n, D?.locale);
			M[e] = {
				tone: "error",
				text: r
			}, A.error(r);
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
		}, F = x([]);
		function I(e) {
			return F.value.find((t) => t.task === e) ?? xt[e];
		}
		async function St() {
			try {
				F.value = await k.listTasks();
			} catch {
				F.value = [];
			}
		}
		let L = x([]), R = x(!0), z = x(null), B = null, V = 0, H = null;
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
				z.value = i(t, "Failed to load maintenance jobs.", D?.locale), e || (V += 1);
			} finally {
				R.value = !1, z.value === null ? G() : (W(), U() && V < T && Ct());
			}
		}
		function q() {
			H !== null && (clearTimeout(H), H = null);
		}
		function Ct() {
			H === null && (H = setTimeout(() => {
				H = null, K();
			}, ht));
		}
		function wt(e) {
			e && (L.value = [e, ...L.value.filter((t) => t.id !== e.id)], G());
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
		function Et(e, t, n) {
			let r = Tt(t, n);
			wt(t.job), r.fresh ? N(e, r.text) : bt(e, r.text);
		}
		let J = x("preview"), Y = x(!1), X = u(() => J.value === "apply");
		async function Dt() {
			j["dedupe-paths"] = !0;
			let e = X.value;
			try {
				Et("dedupe-paths", await k.dedupePaths({ apply: e }), e ? "Merge duplicate paths (APPLY)" : "Merge duplicate paths (dry run)");
			} catch (e) {
				P("dedupe-paths", e, "Failed to start the duplicate-path merge.");
			} finally {
				j["dedupe-paths"] = !1;
			}
		}
		function Ot() {
			X.value ? Y.value = !0 : Dt();
		}
		function kt() {
			Y.value = !1, Dt();
		}
		async function At() {
			j["storage-snapshot"] = !0;
			try {
				Et("storage-snapshot", await k.storageSnapshot(), "Storage snapshot");
			} catch (e) {
				P("storage-snapshot", e, "Failed to start the storage snapshot.");
			} finally {
				j["storage-snapshot"] = !1;
			}
		}
		let Z = x(!1);
		async function jt() {
			Z.value = !1, j["cleanup-orphaned-stats"] = !0;
			try {
				let { data: e } = await k.cleanupOrphanedStats(), t = e.truncated ? ` The per-table cap of ${e.limit} was reached — run it again to continue.` : "";
				N("cleanup-orphaned-stats", `Deleted ${e.total} orphaned statistics rows.${t}`);
			} catch (e) {
				P("cleanup-orphaned-stats", e, "Failed to clean up orphaned statistics.");
			} finally {
				j["cleanup-orphaned-stats"] = !1;
			}
		}
		async function Mt() {
			j["reap-scan-jobs"] = !0;
			try {
				let { data: e } = await k.reapScanJobs(), t = e.floor_applied ? ` The requested age of ${e.requested_older_than_seconds}s was raised to the ${e.older_than_seconds}s minimum.` : "";
				N("reap-scan-jobs", `Reaped ${e.reaped} stale scan jobs.${t}`);
			} catch (e) {
				P("reap-scan-jobs", e, "Failed to reap stale scan jobs.");
			} finally {
				j["reap-scan-jobs"] = !1;
			}
		}
		async function Nt() {
			j["reap-transcode-jobs"] = !0;
			try {
				let { data: e } = await k.reapTranscodeJobs();
				N("reap-transcode-jobs", `Reaped ${e.reaped} stale transcode jobs.`);
			} catch (e) {
				P("reap-transcode-jobs", e, "Failed to reap stale transcode jobs.");
			} finally {
				j["reap-transcode-jobs"] = !1;
			}
		}
		async function Pt() {
			j["backup-create"] = !0;
			try {
				N("backup-create", (await _t.create({})).message || "Backup created.");
			} catch (e) {
				P("backup-create", e, "Failed to create a backup.");
			} finally {
				j["backup-create"] = !1;
			}
		}
		let Q = x(null);
		async function Ft() {
			j["update-status"] = !0;
			try {
				let e = await vt.check();
				Q.value = e, N("update-status", e.updateAvailable ? `Check dispatched. Update available: ${e.latestVersion ?? "unknown"} (running ${e.currentVersion}).` : `Check dispatched. Up to date on ${e.currentVersion}.`);
			} catch (e) {
				P("update-status", e, "Failed to trigger the update check.");
			} finally {
				j["update-status"] = !1;
			}
		}
		function $(e) {
			let t = M[e];
			return t === null ? "" : `admin-tasks__feedback--${t.tone}`;
		}
		function It(e) {
			return e === "completed" ? "success" : e === "failed" ? "error" : e === "running" ? "info" : "neutral";
		}
		function Lt() {
			document.hidden ? (W(), q()) : V === 0 ? G() : V < T && U() && Ct();
		}
		return se(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", Lt), St(), K();
		}), oe(() => {
			W(), q(), typeof document < "u" && document.removeEventListener("visibilitychange", Lt);
		}), (e, t) => {
			let n = le("RouterLink");
			return y(), f("div", fe, [
				p("header", pe, [t[10] ||= p("h1", { class: "admin-tasks__title" }, "Tasks", -1), h(o, {
					variant: "ghost",
					size: "sm",
					"left-icon": "refresh",
					loading: R.value,
					onClick: t[0] ||= (e) => K(!0)
				}, {
					default: w(() => [...t[9] ||= [m(" Refresh jobs ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				h(re, {
					links: C(c).tasks.links,
					details: C(c).tasks.details
				}, {
					default: w(() => [...t[11] ||= [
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
							p("h3", _e, S(I("dedupe-paths").label), 1),
							h(a, { tone: "info" }, {
								default: w(() => [...t[12] ||= [m("queued", -1)]]),
								_: 1
							}),
							h(a, { tone: "warning" }, {
								default: w(() => [...t[13] ||= [m("destructive", -1)]]),
								_: 1
							})
						]),
						p("p", ve, S(I("dedupe-paths").description), 1),
						p("fieldset", ye, [
							t[16] ||= p("legend", { class: "admin-tasks__legend" }, "Mode", -1),
							p("label", be, [de(p("input", {
								"onUpdate:modelValue": t[1] ||= (e) => J.value = e,
								type: "radio",
								name: "dedupe-mode",
								value: "preview"
							}, null, 512), [[ue, J.value]]), t[14] ||= p("span", null, "Dry run — report what would be merged, change nothing", -1)]),
							p("label", xe, [de(p("input", {
								"onUpdate:modelValue": t[2] ||= (e) => J.value = e,
								type: "radio",
								name: "dedupe-mode",
								value: "apply"
							}, null, 512), [[ue, J.value]]), t[15] ||= p("span", null, "Apply — permanently merge the duplicate rows", -1)])
						]),
						X.value ? (y(), f("p", Se, " Apply mode is armed: this run will delete duplicate media rows. ")) : (y(), f("p", Ce, " Dry-run mode: nothing will be changed. ")),
						p("div", we, [h(o, {
							variant: X.value ? "danger" : "solid",
							size: "sm",
							loading: j["dedupe-paths"],
							onClick: Ot
						}, {
							default: w(() => [m(S(X.value ? "Merge duplicate paths (apply)" : "Merge duplicate paths (dry run)"), 1)]),
							_: 1
						}, 8, ["variant", "loading"])]),
						M["dedupe-paths"] ? (y(), f("p", {
							key: 2,
							class: v(["admin-tasks__feedback", $("dedupe-paths")]),
							role: "status"
						}, S(M["dedupe-paths"]?.text), 3)) : d("", !0)
					]),
					p("p", Te, [
						t[18] ||= m(" There is no server endpoint that scans every library at once. Scans are started per library on the ", -1),
						h(n, { to: { name: "admin-libraries" } }, {
							default: w(() => [...t[17] ||= [m("Libraries", -1)]]),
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
						p("div", Oe, [p("h3", ke, S(I("storage-snapshot").label), 1), h(a, { tone: "info" }, {
							default: w(() => [...t[21] ||= [m("queued", -1)]]),
							_: 1
						})]),
						p("p", Ae, S(I("storage-snapshot").description), 1),
						p("div", je, [h(o, {
							variant: "solid",
							size: "sm",
							loading: j["storage-snapshot"],
							onClick: At
						}, {
							default: w(() => [...t[22] ||= [m(" Take storage snapshot ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						M["storage-snapshot"] ? (y(), f("p", {
							key: 0,
							class: v(["admin-tasks__feedback", $("storage-snapshot")]),
							role: "status"
						}, S(M["storage-snapshot"]?.text), 3)) : d("", !0)
					]),
					p("div", Me, [
						p("div", Ne, [
							p("h3", Pe, S(I("cleanup-orphaned-stats").label), 1),
							h(a, { tone: "neutral" }, {
								default: w(() => [...t[23] ||= [m("sync", -1)]]),
								_: 1
							}),
							h(a, { tone: "warning" }, {
								default: w(() => [...t[24] ||= [m("destructive", -1)]]),
								_: 1
							})
						]),
						p("p", Fe, S(I("cleanup-orphaned-stats").description), 1),
						p("div", Ie, [h(o, {
							variant: "danger",
							size: "sm",
							loading: j["cleanup-orphaned-stats"],
							onClick: t[3] ||= (e) => Z.value = !0
						}, {
							default: w(() => [...t[25] ||= [m(" Clean up orphaned stats ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						M["cleanup-orphaned-stats"] ? (y(), f("p", {
							key: 0,
							class: v(["admin-tasks__feedback", $("cleanup-orphaned-stats")]),
							role: "status"
						}, S(M["cleanup-orphaned-stats"]?.text), 3)) : d("", !0)
					]),
					p("div", Le, [t[28] ||= p("div", { class: "admin-tasks__card-head" }, [p("h3", { class: "admin-tasks__card-title" }, "Recent jobs")], -1), R.value ? (y(), f("div", Re, [h(te, {
						variant: "text",
						lines: 3
					})])) : L.value.length === 0 ? (y(), f(l, { key: 1 }, [z.value ? (y(), ae(ne, {
						key: 0,
						icon: "alert",
						title: "Couldn’t load maintenance jobs",
						description: z.value
					}, {
						actions: w(() => [h(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "rewind",
							onClick: t[4] ||= (e) => K(!0)
						}, {
							default: w(() => [...t[26] ||= [m("Retry jobs", -1)]]),
							_: 1
						})]),
						_: 1
					}, 8, ["description"])) : (y(), f("p", ze, "No maintenance jobs yet."))], 64)) : (y(), f(l, { key: 2 }, [z.value ? (y(), f("p", Be, S(z.value), 1)) : d("", !0), p("div", Ve, [p("table", He, [t[27] ||= p("thead", null, [p("tr", null, [
						p("th", { scope: "col" }, "Task"),
						p("th", { scope: "col" }, "Status"),
						p("th", { scope: "col" }, "Queued"),
						p("th", { scope: "col" }, "Finished"),
						p("th", { scope: "col" }, "Error")
					])], -1), p("tbody", null, [(y(!0), f(l, null, ce(L.value, (e) => (y(), f("tr", { key: e.id }, [
						p("td", null, S(e.task), 1),
						p("td", null, [h(a, { tone: It(e.status) }, {
							default: w(() => [m(S(e.status), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						p("td", Ue, S(e.queued_at ?? "—"), 1),
						p("td", We, S(e.completed_at ?? "—"), 1),
						p("td", Ge, S(e.error ?? ""), 1)
					]))), 128))])])])], 64))])
				]),
				p("section", Ke, [t[35] ||= p("h2", {
					id: "tasks-backup-heading",
					class: "admin-tasks__subtitle"
				}, "Backups", -1), p("div", qe, [
					p("div", Je, [t[31] ||= p("h3", { class: "admin-tasks__card-title" }, "Create a backup now", -1), h(a, { tone: "neutral" }, {
						default: w(() => [...t[30] ||= [m("sync", -1)]]),
						_: 1
					})]),
					t[34] ||= p("p", { class: "admin-tasks__desc" }, " Snapshot the database and settings immediately, outside the automatic schedule. ", -1),
					p("div", Ye, [h(o, {
						variant: "solid",
						size: "sm",
						loading: j["backup-create"],
						onClick: Pt
					}, {
						default: w(() => [...t[32] ||= [m(" Create backup now ", -1)]]),
						_: 1
					}, 8, ["loading"]), h(n, {
						to: { name: "admin-backup" },
						class: "admin-tasks__link"
					}, {
						default: w(() => [...t[33] ||= [m(" Go to Backup ", -1)]]),
						_: 1
					})]),
					M["backup-create"] ? (y(), f("p", {
						key: 0,
						class: v(["admin-tasks__feedback", $("backup-create")]),
						role: "status"
					}, S(M["backup-create"]?.text), 3)) : d("", !0)
				])]),
				p("section", Xe, [
					t[40] ||= p("h2", {
						id: "tasks-reapers-heading",
						class: "admin-tasks__subtitle"
					}, "Reapers", -1),
					p("div", Ze, [
						p("div", Qe, [p("h3", $e, S(I("reap-scan-jobs").label), 1), h(a, { tone: "neutral" }, {
							default: w(() => [...t[36] ||= [m("sync", -1)]]),
							_: 1
						})]),
						p("p", et, S(I("reap-scan-jobs").description), 1),
						p("div", tt, [h(o, {
							variant: "solid",
							size: "sm",
							loading: j["reap-scan-jobs"],
							onClick: Mt
						}, {
							default: w(() => [...t[37] ||= [m(" Reap stale scan jobs ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						M["reap-scan-jobs"] ? (y(), f("p", {
							key: 0,
							class: v(["admin-tasks__feedback", $("reap-scan-jobs")]),
							role: "status"
						}, S(M["reap-scan-jobs"]?.text), 3)) : d("", !0)
					]),
					p("div", nt, [
						p("div", rt, [p("h3", it, S(I("reap-transcode-jobs").label), 1), h(a, { tone: "neutral" }, {
							default: w(() => [...t[38] ||= [m("sync", -1)]]),
							_: 1
						})]),
						p("p", at, S(I("reap-transcode-jobs").description), 1),
						p("div", ot, [h(o, {
							variant: "solid",
							size: "sm",
							loading: j["reap-transcode-jobs"],
							onClick: Nt
						}, {
							default: w(() => [...t[39] ||= [m(" Reap stale transcode jobs ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						M["reap-transcode-jobs"] ? (y(), f("p", {
							key: 0,
							class: v(["admin-tasks__feedback", $("reap-transcode-jobs")]),
							role: "status"
						}, S(M["reap-transcode-jobs"]?.text), 3)) : d("", !0)
					])
				]),
				p("section", st, [t[44] ||= p("h2", {
					id: "tasks-plugins-heading",
					class: "admin-tasks__subtitle"
				}, "Plugins", -1), p("p", ct, [
					t[42] ||= m(" Checking for and applying plugin updates lives on the ", -1),
					h(n, { to: { name: "admin-plugins" } }, {
						default: w(() => [...t[41] ||= [m("Plugins", -1)]]),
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
							onClick: Ft
						}, {
							default: w(() => [...t[45] ||= [m(" Check for updates now ", -1)]]),
							_: 1
						}, 8, ["loading"])]),
						Q.value ? (y(), f("p", ft, " Running " + S(Q.value.currentVersion) + " · latest seen " + S(Q.value.latestVersion ?? "unknown"), 1)) : d("", !0),
						M["update-status"] ? (y(), f("p", {
							key: 1,
							class: v(["admin-tasks__feedback", $("update-status")]),
							role: "status"
						}, S(M["update-status"]?.text), 3)) : d("", !0)
					]),
					p("p", pt, [
						t[49] ||= m(" Restarting the server is on the ", -1),
						h(n, { to: { name: "admin-settings" } }, {
							default: w(() => [...t[48] ||= [m("Settings", -1)]]),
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
					footer: w(() => [h(o, {
						variant: "ghost",
						size: "sm",
						onClick: t[5] ||= (e) => Z.value = !1
					}, {
						default: w(() => [...t[52] ||= [m("Cancel", -1)]]),
						_: 1
					}), h(o, {
						variant: "danger",
						size: "sm",
						loading: j["cleanup-orphaned-stats"],
						onClick: jt
					}, {
						default: w(() => [...t[53] ||= [m(" Delete orphaned stats ", -1)]]),
						_: 1
					}, 8, ["loading"])]),
					default: w(() => [t[54] ||= p("p", null, [m(" This permanently deletes statistics rows whose media item no longer exists. It cannot be undone. "), p("strong", null, "Continue?")], -1)]),
					_: 1
				}, 8, ["model-value"]),
				h(s, {
					"model-value": Y.value,
					title: "Apply duplicate-path merge",
					size: "sm",
					"onUpdate:modelValue": t[8] ||= (e) => Y.value = !1
				}, {
					footer: w(() => [h(o, {
						variant: "ghost",
						size: "sm",
						onClick: t[7] ||= (e) => Y.value = !1
					}, {
						default: w(() => [...t[55] ||= [m("Cancel", -1)]]),
						_: 1
					}), h(o, {
						variant: "danger",
						size: "sm",
						loading: j["dedupe-paths"],
						onClick: kt
					}, {
						default: w(() => [...t[56] ||= [m(" Merge for real ", -1)]]),
						_: 1
					}, 8, ["loading"])]),
					default: w(() => [t[57] ||= p("p", null, [m(" Apply mode permanently merges duplicate media rows and deletes the losers. Run a dry run first if you have not. "), p("strong", null, "Continue?")], -1)]),
					_: 1
				}, 8, ["model-value"])
			]);
		};
	}
}), [["__scopeId", "data-v-69e26771"]]);
export { E as default };

//# sourceMappingURL=TasksPage-BEBTOgrb.js.map