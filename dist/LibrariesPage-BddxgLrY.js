import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as ee, createTextVNode as o, createVNode as s, defineComponent as c, inject as te, normalizeClass as ne, normalizeStyle as re, onBeforeUnmount as ie, onMounted as ae, openBlock as l, ref as u, renderList as oe, toDisplayString as d, unref as se, vModelText as ce, watch as le, withCtx as f, withDirectives as ue, withModifiers as de } from "vue";
import { t as et } from "./client-DlPEoRga.js";
import { n as p, t as tt } from "./libraries-DE0wJeeg.js";
import { c as nt } from "./messages-C8X72_Vt.js";
import { n as rt, t as it } from "./metadata-sources-BH4olhf8.js";
import { t as at } from "./useToastStore-C-q9iRWV.js";
import { r as m } from "./wireErrors-BPJrp8Hi.js";
import { t as ot } from "./useSequencedFetch-CL2OpUsD.js";
import { t as st } from "./Badge-D8IkWnLr.js";
import { t as h } from "./Button-CuF_qgrT.js";
import { t as ct } from "./Menu-Bd43MeTu.js";
import { t as lt } from "./Modal-27didfsW.js";
import { t as ut } from "./Select-BYDp3BI8.js";
import { t as dt } from "./Switch-BeGr2qQG.js";
import { t as en } from "./Skeleton-C0xAhLqP.js";
import { t as tn } from "./EmptyState-CWbF6ybR.js";
import { t as nn } from "./PageHint-MObEntOT.js";
import { t as rn } from "./helpLinks-CN9XVFOD.js";
import { n as an } from "./Icon-CkPyiVbe.js";
// src/pages/admin/LibrariesPage.vue?vue&type=script&setup=true&lang.ts
var on = {
	class: "admin-libraries",
	"aria-labelledby": "libraries-heading"
}, sn = { class: "admin-libraries__head" }, cn = {
	key: 0,
	class: "admin-libraries__skel"
}, ln = {
	key: 3,
	class: "admin-libraries__table",
	"aria-label": "Libraries"
}, un = ["data-stale", "data-testid"], dn = {
	key: 0,
	class: "admin-libraries__error"
}, er = ["data-testid"], tr = ["aria-valuenow", "aria-label"], nr = { class: "admin-libraries__progress-meta" }, rr = {
	key: 0,
	class: "admin-libraries__progress-file"
}, ir = ["data-testid"], ar = { class: "admin-libraries__actions" }, or = { class: "admin-libraries__field" }, sr = { class: "admin-libraries__field" }, cr = ["value"], lr = {
	key: 2,
	class: "admin-libraries__hint-text"
}, ur = { class: "admin-libraries__field" }, dr = {
	key: 0,
	class: "admin-libraries__field"
}, ei = {
	key: 1,
	class: "admin-libraries__field"
}, ti = { class: "admin-libraries__field" }, ni = {
	key: 2,
	class: "admin-libraries__field"
}, ri = {
	class: "admin-libraries__imagetypes",
	role: "group",
	"aria-label": "Artwork types"
}, ii = { class: "admin-libraries__checkbox" }, ai = [
	"checked",
	"aria-label",
	"onChange"
], oi = { class: "admin-libraries__checkbox-text" }, si = { class: "admin-libraries__checkbox-label" }, ci = {
	key: 0,
	class: "admin-libraries__checkbox-providers"
}, li = {
	key: 0,
	class: "admin-libraries__skel"
}, ui = {
	key: 2,
	class: "admin-libraries__table",
	"aria-label": "Scan history"
}, di = ["data-testid"], ea = ["data-testid"], ta = { class: "admin-libraries__date" }, na = { class: "admin-libraries__date" }, ra = 2e3, ia = "Couldn’t load libraries", aa = 3, oa = 1e4, sa = /*#__PURE__*/ an(/* @__PURE__ */ c({
	__name: "LibrariesPage",
	props: {
		client: {},
		pollIntervalMs: {}
	},
	setup(c) {
		let an = /* @__PURE__ */ new Set([
			"movie",
			"series",
			"video",
			"photo",
			"book",
			"audiobook"
		]), sa = c, ca = te("apiBase", ""), g = te("phlixConfig", null), la = t(() => typeof ca == "string" ? ca : ca?.value ?? ""), ua = sa.client ?? new et({ baseUrl: la.value }), _ = new tt(ua), da = new it(ua), v = at(), eo = t(() => sa.pollIntervalMs ?? ra), to = t(() => p.map((e) => ({
			value: e,
			label: e
		})));
		function no(e) {
			return e === "completed" || e === "failed";
		}
		function ro(e) {
			if (!e) return "Idle";
			switch (e.status) {
				case "queued": return "Queued";
				case "running": return "Running";
				case "completed": return "Completed";
				case "failed": return "Failed";
				default: return e.status;
			}
		}
		function io(e) {
			if (!e) return "neutral";
			switch (e.status) {
				case "queued":
				case "running": return "info";
				case "completed": return "success";
				case "failed": return "error";
				default: return "neutral";
			}
		}
		let ao = {
			scan: "Scan",
			rescan: "Rescan",
			metadata: "Metadata match",
			metadata_refresh: "Metadata refresh",
			prune: "Prune missing files",
			clear_metadata: "Clear metadata",
			clear_artwork: "Clear artwork",
			delete_all: "Delete all items",
			media_assets: "Media assets"
		};
		function oo(e) {
			let t = String(e), n = p.find((e) => e === t);
			n && (F.value = n);
		}
		function y(e) {
			let t = e?.items_failed ?? 0;
			return !Number.isFinite(t) || t <= 0 ? "" : `${nt(t, "file", "files")} could not be indexed`;
		}
		function so(e) {
			return !!e && e.status === "running" && (e.items_found ?? 0) > 0;
		}
		function co(e) {
			if (!so(e) || !e) return 0;
			let t = e.items_updated / e.items_found * 100;
			return Math.max(0, Math.min(100, Math.round(t)));
		}
		function lo(e) {
			let t = e?.current_path;
			if (!t) return "";
			let n = t.split("/");
			return n[n.length - 1] || t;
		}
		let uo = u([]), es = u(!0), b = u(null), x = u({}), S = {}, C = /* @__PURE__ */ new Set(), w = {}, T = {}, E = /* @__PURE__ */ new Set(), D = u({}), O = !1;
		function ts(e, t) {
			!!D.value[e] !== t && (D.value = {
				...D.value,
				[e]: t
			});
		}
		function k(e) {
			let t = T[e];
			t !== void 0 && (clearTimeout(t), delete T[e]);
		}
		function ns(e) {
			let t = S[e];
			t !== void 0 && (clearInterval(t), delete S[e]);
		}
		function rs(e) {
			ns(e), k(e), C.delete(e), E.delete(e);
		}
		function is(e) {
			O || T[e] === void 0 && (T[e] = setTimeout(() => {
				delete T[e], os(e);
			}, oa));
		}
		function as(e) {
			let t = (w[e] ?? 0) + 1;
			w[e] = t, ts(e, !0), ns(e), t >= aa ? rs(e) : is(e);
		}
		async function os(e) {
			if (!O) try {
				let t = await _.scanStatus(e);
				if (O) return;
				x.value = {
					...x.value,
					[e]: t
				}, w[e] = 0, ts(e, !1), k(e), t === null || no(t.status) ? rs(e) : A(e);
			} catch {
				if (O) return;
				as(e);
			}
		}
		function A(e) {
			O || S[e] === void 0 && (S[e] = setInterval(() => {
				os(e);
			}, eo.value));
		}
		function ss() {
			for (let e of Object.keys(S)) ns(e), C.add(e);
			for (let e of Object.keys(T)) k(e), E.add(e);
		}
		function cs() {
			if (!O) {
				for (let e of C) A(e);
				C.clear();
				for (let e of E) is(e);
				E.clear();
			}
		}
		function ls() {
			O || (document.hidden ? ss() : cs());
		}
		async function j() {
			if (!O) {
				es.value = !0, b.value = null;
				try {
					let e = await _.list();
					if (O) return;
					uo.value = e, oc(e), await Promise.all(e.map(async (e) => {
						try {
							let t = await _.scanStatus(e.id);
							if (O) return;
							x.value = {
								...x.value,
								[e.id]: t
							}, t !== null && !no(t.status) && A(e.id);
						} catch {}
					}));
				} catch (e) {
					if (O) return;
					b.value = m(e, ia, g?.locale), v.error(b.value);
				} finally {
					O || (es.value = !1);
				}
			}
		}
		let M = u(!1), N = u(null), P = u(""), F = u(p[0]), I = u(""), L = u(!1), R = u(!0), z = u(!1), us = u(!1), ds = t(() => N.value ? "Edit library" : "Add library"), ec = t(() => N.value ? String(N.value.type) : F.value), B = u([]), V = u([]), H = u(!1), tc = u({}), nc = t(() => N.value ? String(N.value.type) : F.value);
		function rc(e, t, n) {
			let r = { ...e };
			return n.length ? r[t] = n : delete r[t], Object.keys(r).length ? r : null;
		}
		let ic = u(!1), U = u([]), W = u({}), ac = u(!1);
		function oc(e) {
			let t = e.find((e) => Array.isArray(e.image_types?.available) && e.image_types.available.length > 0);
			t?.image_types?.available && (U.value = t.image_types.available);
		}
		function sc(e) {
			let t = e?.image_types?.available ?? U.value;
			t.length && (U.value = t);
			let n = e?.image_types?.enabled ?? U.value.filter((e) => e.default).map((e) => e.type), r = {};
			for (let e of U.value) r[e.type] = n.includes(e.type);
			W.value = r, ac.value = !1;
		}
		let cc = [
			"imdb",
			"tmdb",
			"tvdb"
		], lc = t(() => F.value === "music" ? B.value.filter((e) => !cc.includes(e)) : B.value), uc = t(() => V.value.filter((e) => lc.value.includes(e)));
		async function dc() {
			if (!ic.value) {
				ic.value = !0;
				try {
					B.value = await da.listSources();
				} catch {
					B.value = [];
				}
			}
		}
		function el(e) {
			let t = e?.options?.metadata_priority, n = t && typeof t == "object" && !Array.isArray(t) ? t : {};
			tc.value = { ...n };
			let r = e ? String(e.type) : F.value, i = Array.isArray(n[r]) ? n[r].filter((e) => typeof e == "string") : [];
			V.value = i.length ? i : B.value.slice(), H.value = !1;
		}
		function tl(e) {
			V.value = e, H.value = !0;
		}
		le(B, () => {
			M.value && !H.value && V.value.length === 0 && (V.value = B.value.slice());
		});
		function nl(e) {
			return typeof e == "boolean" ? e : typeof e == "number" ? e === 1 : typeof e == "string" && [
				"1",
				"true",
				"yes",
				"on"
			].includes(e.trim().toLowerCase());
		}
		function rl(e) {
			R.value = !e?.auto_collections || nl(e.auto_collections.enabled), z.value = !1;
		}
		function il(e) {
			R.value = e, z.value = !0;
		}
		function al() {
			N.value = null, P.value = "", F.value = p[0], I.value = "", L.value = !1, el(null), sc(null), rl(null), M.value = !0;
		}
		function ol(e) {
			N.value = e, P.value = e.name;
			let t = p.find((t) => t === e.type);
			F.value = t ?? p[0], I.value = e.paths?.join("\n") ?? "", L.value = nl(e.options?.series_per_directory), el(e), sc(e), rl(e), M.value = !0;
		}
		function sl() {
			M.value = !1, N.value = null;
		}
		async function cl() {
			if (!P.value.trim()) {
				v.error("Name is required.");
				return;
			}
			let e = I.value.split("\n").map((e) => e.trim()).filter((e) => e.length > 0);
			if (e.length === 0) v.error("Select at least one path.");
			else {
				us.value = !0;
				try {
					let t = N.value, n = F.value === "series", r = an.has(F.value);
					if (t) {
						let i = {
							name: P.value,
							paths: e
						};
						n && (i.series_per_directory = L.value), H.value && (i.metadata_priority = rc(tc.value, nc.value, V.value)), ac.value && (i.image_types = { ...W.value }), r && z.value && (i.autoCollections = R.value), await _.update(t.id, i), v.success("Library updated.");
					} else {
						let t = {
							name: P.value,
							type: F.value,
							paths: e
						};
						n && (t.series_per_directory = L.value), H.value && (t.metadata_priority = V.value.length ? { [F.value]: V.value } : null), ac.value && (t.image_types = { ...W.value }), r && z.value && (t.autoCollections = R.value);
						let i = await _.create(t);
						v.success(i.message || "Library created.");
					}
					sl(), await j();
				} catch (e) {
					v.error(m(e, "Couldn’t save library.", g?.locale));
				} finally {
					us.value = !1;
				}
			}
		}
		let G = u(null), K = u(!1), ll = t(() => {
			let e = G.value?.item_count;
			return typeof e == "number" && Number.isInteger(e) && e >= 0 ? e : null;
		});
		async function ul() {
			let e = G.value;
			if (e && !K.value) {
				K.value = !0;
				try {
					await _.remove(e.id), v.success("Library deleted."), G.value = null, await j();
				} catch (e) {
					v.error(m(e, "Couldn’t delete library.", g?.locale)), G.value = null;
				} finally {
					K.value = !1;
				}
			}
		}
		function dl(e, t) {
			switch (t) {
				case "scan": return _.scan(e.id);
				case "rescan": return _.rescan(e.id);
				case "metadata": return _.matchMetadata(e.id);
				case "refresh-metadata": return _.refreshMetadata(e.id);
				case "prune": return _.prune(e.id);
				case "clear-metadata": return _.clearMetadata(e.id);
				case "clear-artwork": return _.clearArtwork(e.id);
				case "delete-all": return _.deleteAll(e.id);
				case "regenerate-assets": return _.regenerateAssets(e.id);
			}
		}
		function eu(e, t) {
			switch (e) {
				case "metadata":
				case "refresh-metadata":
				case "clear-metadata": return `Metadata job queued (job ${t}).`;
				case "clear-artwork": return `Artwork job queued (job ${t}).`;
				case "prune":
				case "delete-all": return `Cleanup queued (job ${t}).`;
				case "regenerate-assets": return `Media-asset regeneration queued (job ${t}).`;
				default: return `Scan queued (job ${t}).`;
			}
		}
		let q = u(/* @__PURE__ */ new Set());
		function tu(e, t) {
			return `${e.id}:${t}`;
		}
		function J(e, t) {
			return q.value.has(tu(e, t));
		}
		async function Y(e, t) {
			let n = tu(e, t);
			if (!q.value.has(n)) {
				q.value = new Set(q.value).add(n);
				try {
					let n = await dl(e, t);
					if (O) return;
					v.success(n.message || eu(t, n.job_id)), k(e.id), w[e.id] = 0, ts(e.id, !1);
					let r = x.value[e.id];
					x.value = {
						...x.value,
						[e.id]: r ? {
							...r,
							status: "queued"
						} : null
					}, A(e.id), os(e.id);
				} catch (e) {
					if (O) return;
					v.error(m(e, "Couldn’t queue operation.", g?.locale));
				} finally {
					let e = new Set(q.value);
					e.delete(n), q.value = e;
				}
			}
		}
		let nu = {
			prune: {
				title: "Prune removed files",
				confirmLabel: "Prune removed",
				danger: !1,
				message: "Remove every item in “{name}” whose file no longer exists on disk? Their watch progress and metadata go with them. Items that are merely unreadable right now (unmounted drive, permissions) are removed too — re-add the files and rescan to bring them back."
			},
			"clear-metadata": {
				title: "Clear metadata",
				confirmLabel: "Clear metadata",
				danger: !1,
				message: "Reset every item in “{name}” to filesystem basics? The items and your watch progress / list entries are kept — run Match metadata afterwards to re-fetch details."
			},
			"clear-artwork": {
				title: "Clear cached artwork",
				confirmLabel: "Clear artwork",
				danger: !1,
				message: "Delete the locally cached images for “{name}” to free disk space? Artwork is re-downloaded on the next metadata match."
			},
			"delete-all": {
				title: "Delete all items",
				confirmLabel: "Delete all items",
				danger: !0,
				message: "Permanently remove EVERY item in “{name}”, including all watch progress, list entries and ratings? This cannot be undone."
			}
		}, X = u(null), Z = t(() => X.value ? nu[X.value.op] : null), ru = t(() => X.value && Z.value ? Z.value.message.replace("{name}", X.value.lib.name) : "");
		function iu(e, t) {
			X.value = {
				lib: e,
				op: t
			};
		}
		async function au() {
			let e = X.value;
			e && (X.value = null, await Y(e.lib, e.op));
		}
		function ou(e) {
			return [
				{
					label: "Rescan",
					disabled: J(e, "rescan"),
					onClick: () => void Y(e, "rescan")
				},
				{
					label: "Recheck all metadata",
					disabled: J(e, "refresh-metadata"),
					onClick: () => void Y(e, "refresh-metadata")
				},
				{
					label: "Prune removed",
					onClick: () => iu(e, "prune")
				},
				{
					label: "Regenerate media assets",
					disabled: J(e, "regenerate-assets"),
					onClick: () => void Y(e, "regenerate-assets")
				},
				{
					label: "Clear metadata",
					onClick: () => iu(e, "clear-metadata")
				},
				{
					label: "Clear cached artwork",
					onClick: () => iu(e, "clear-artwork")
				},
				{
					label: "Delete all items",
					danger: !0,
					onClick: () => iu(e, "delete-all")
				},
				{
					label: "Delete",
					danger: !0,
					onClick: () => {
						G.value = e;
					}
				}
			];
		}
		let Q = u(null), $ = u([]), su = u(!1), cu = t(() => Q.value ? `Scan history — ${Q.value.name}` : "Scan history"), lu = t({
			get: () => Q.value !== null,
			set: (e) => {
				e || ed();
			}
		}), uu = ot();
		async function du(e) {
			Q.value = e, $.value = [], su.value = !0, await uu.run(() => _.scanHistory(e.id), {
				apply: (e) => {
					$.value = e;
				},
				fail: (e) => {
					v.error(m(e, "Couldn’t load history.", g?.locale));
				},
				settle: () => {
					su.value = !1;
				}
			});
		}
		function ed() {
			Q.value = null, $.value = [];
		}
		return ae(() => {
			dc(), j(), document.addEventListener("visibilitychange", ls);
		}), ie(() => {
			O = !0;
			for (let e of Object.keys(S)) clearInterval(S[e]), delete S[e];
			for (let e of Object.keys(T)) clearTimeout(T[e]), delete T[e];
			C.clear(), E.clear(), document.removeEventListener("visibilitychange", ls);
		}), (t, c) => (l(), i("section", on, [
			a("header", sn, [c[10] ||= a("h1", {
				id: "libraries-heading",
				class: "admin-libraries__title"
			}, "Libraries", -1), s(h, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: al
			}, {
				default: f(() => [...c[9] ||= [o("Add library", -1)]]),
				_: 1
			})]),
			s(nn, {
				links: se(rn).libraries.links,
				details: se(rn).libraries.details
			}, {
				default: f(() => [...c[11] ||= [
					o(" Each library has a set of operations for keeping it in sync with disk and with online metadata. A live percentage is shown while any of them run. Expand ", -1),
					a("strong", null, "“What do these operations do?”", -1),
					o(" below for when to use each. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			c[38] ||= ee("<details class=\"admin-libraries__help\" open data-v-fe2df072><summary class=\"admin-libraries__help-summary\" data-v-fe2df072>What do these operations do?</summary><dl class=\"admin-libraries__help-list\" data-v-fe2df072><dt data-v-fe2df072>Scan</dt><dd data-v-fe2df072> Imports new and changed files from disk, keeping every existing item along with its posters, watch progress and list entries. Does <em data-v-fe2df072>not</em> contact TMDB/IMDB. Run it after you add, rename or remove media. </dd><dt data-v-fe2df072>Match metadata</dt><dd data-v-fe2df072> Fetches TMDB/IMDB details and artwork <em data-v-fe2df072>only</em> for items that don’t have metadata yet — already-matched items are skipped. Run it after a Scan to fill in the new items. </dd><dt data-v-fe2df072>Recheck all metadata</dt><dd data-v-fe2df072> Forces a fresh metadata fetch for <em data-v-fe2df072>every</em> item: updates existing entries and backfills newly-tracked fields (episode stills, trailers, logos, certifications). Use it after a metadata feature update or to refresh stale data. </dd><dt data-v-fe2df072>Rescan</dt><dd data-v-fe2df072> Rescans from disk and prunes only the items whose files are truly gone. <strong data-v-fe2df072>Non-destructive</strong> — surviving items keep their watch progress, list entries and metadata, and an unmounted drive won’t wipe the library. Use it to repair a library that has drifted out of sync. </dd><dt data-v-fe2df072>Prune removed</dt><dd data-v-fe2df072> Removes only the items whose files no longer exist, without a full rescan. </dd><dt data-v-fe2df072>Regenerate media assets</dt><dd data-v-fe2df072> Re-creates the file-based media assets (chapter thumbnails, trickplay sprite, Roku BIF) for the library’s existing items. <strong data-v-fe2df072>Idempotent</strong> — firing it while a regeneration is already queued is a no-op success, not an error. </dd><dt data-v-fe2df072>Clear metadata</dt><dd data-v-fe2df072> Resets items to filesystem basics (the items and your watch data are kept) so a later Match metadata can re-fetch cleanly. </dd><dt data-v-fe2df072>Clear cached artwork</dt><dd data-v-fe2df072> Deletes locally cached images to free disk space; they are re-downloaded on the next metadata match. </dd><dt class=\"admin-libraries__help-danger\" data-v-fe2df072>Delete all items</dt><dd data-v-fe2df072><strong data-v-fe2df072>Destructive.</strong> Removes every item in the library <em data-v-fe2df072>and</em> its watch progress, list entries and ratings. Only use this for a full reset. </dd></dl></details>", 1),
			es.value ? (l(), i("div", cn, [s(en, {
				variant: "text",
				lines: 6
			})])) : b.value ? (l(), n(tn, {
				key: 1,
				icon: "alert",
				title: ia,
				description: b.value && b.value !== ia ? b.value : void 0,
				role: "alert"
			}, {
				actions: f(() => [s(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: j
				}, {
					default: f(() => [...c[12] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : uo.value.length === 0 ? (l(), n(tn, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add one to get started."
			}, {
				actions: f(() => [s(h, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: al
				}, {
					default: f(() => [...c[13] ||= [o("Add library", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (l(), i("table", ln, [c[19] ||= a("thead", null, [a("tr", null, [
				a("th", { scope: "col" }, "Name"),
				a("th", { scope: "col" }, "Type"),
				a("th", { scope: "col" }, "Paths"),
				a("th", { scope: "col" }, "Status"),
				a("th", {
					scope: "col",
					class: "admin-libraries__actions-col"
				}, "Actions")
			])], -1), a("tbody", null, [(l(!0), i(e, null, oe(uo.value, (e) => {
				var t;
				return l(), i("tr", { key: e.id }, [
					a("td", null, d(e.name), 1),
					a("td", null, d(e.type), 1),
					a("td", null, d(e.paths?.length ?? 0) + " paths", 1),
					a("td", null, [a("span", {
						class: ne(["admin-libraries__status", { "admin-libraries__status--stale": D.value[e.id] === !0 }]),
						"data-stale": D.value[e.id] === !0 ? "true" : "false",
						"data-testid": `status-${e.id}`
					}, [
						s(st, { tone: io(x.value[e.id]) }, {
							default: f(() => [o(d(ro(x.value[e.id])), 1)]),
							_: 2
						}, 1032, ["tone"]),
						x.value[e.id]?.status === "failed" && x.value[e.id]?.error ? (l(), i("span", dn, d(x.value[e.id]?.error), 1)) : so(x.value[e.id]) ? (l(), i("span", {
							key: 1,
							class: "admin-libraries__progress",
							"data-testid": `progress-${e.id}`
						}, [
							a("span", {
								class: "admin-libraries__progress-bar",
								role: "progressbar",
								"aria-valuenow": co(x.value[e.id]),
								"aria-valuemin": "0",
								"aria-valuemax": "100",
								"aria-label": `Scan progress for ${e.name}`
							}, [a("span", {
								class: "admin-libraries__progress-fill",
								style: re({ width: co(x.value[e.id]) + "%" })
							}, null, 4)], 8, tr),
							a("span", nr, d(co(x.value[e.id])) + "% · " + d((t = x.value[e.id]) ? `${t.items_updated} / ${t.items_found}` : ""), 1),
							lo(x.value[e.id]) ? (l(), i("span", rr, d(lo(x.value[e.id])), 1)) : r("", !0)
						], 8, er)) : r("", !0),
						y(x.value[e.id]) ? (l(), i("span", {
							key: 2,
							class: "admin-libraries__failed",
							"data-testid": `failed-${e.id}`,
							role: "status"
						}, [s(st, { tone: "warning" }, {
							default: f(() => [o(d(y(x.value[e.id])), 1)]),
							_: 2
						}, 1024)], 8, ir)) : r("", !0)
					], 10, un)]),
					a("td", null, [a("div", ar, [
						s(h, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Edit ${e.name}`,
							onClick: (t) => ol(e)
						}, {
							default: f(() => [...c[14] ||= [o(" Edit ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(h, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Scan ${e.name}`,
							disabled: J(e, "scan"),
							onClick: (t) => Y(e, "scan")
						}, {
							default: f(() => [...c[15] ||= [o(" Scan ", -1)]]),
							_: 1
						}, 8, [
							"aria-label",
							"disabled",
							"onClick"
						]),
						s(h, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Match metadata for ${e.name}`,
							disabled: J(e, "metadata"),
							onClick: (t) => Y(e, "metadata")
						}, {
							default: f(() => [...c[16] ||= [o(" Match metadata ", -1)]]),
							_: 1
						}, 8, [
							"aria-label",
							"disabled",
							"onClick"
						]),
						s(ct, { items: ou(e) }, {
							default: f(() => [s(h, {
								variant: "ghost",
								size: "sm",
								"right-icon": "chevron-down",
								"aria-label": `More actions for ${e.name}`
							}, {
								default: f(() => [...c[17] ||= [o(" More ", -1)]]),
								_: 1
							}, 8, ["aria-label"])]),
							_: 2
						}, 1032, ["items"]),
						s(h, {
							variant: "ghost",
							size: "sm",
							"aria-label": `History for ${e.name}`,
							onClick: (t) => du(e)
						}, {
							default: f(() => [...c[18] ||= [o(" History ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]);
			}), 128))])])),
			s(lt, {
				modelValue: M.value,
				"onUpdate:modelValue": c[3] ||= (e) => M.value = e,
				title: ds.value,
				onClose: sl
			}, {
				footer: f(() => [s(h, {
					variant: "ghost",
					size: "sm",
					onClick: sl
				}, {
					default: f(() => [...c[29] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(h, {
					variant: "solid",
					size: "sm",
					loading: us.value,
					onClick: cl
				}, {
					default: f(() => [o(d(N.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: f(() => [a("form", {
					class: "admin-libraries__form",
					onSubmit: de(cl, ["prevent"])
				}, [
					a("label", or, [c[20] ||= a("span", { class: "admin-libraries__label" }, "Name", -1), ue(a("input", {
						"onUpdate:modelValue": c[0] ||= (e) => P.value = e,
						type: "text",
						class: "admin-libraries__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[ce, P.value]])]),
					a("div", sr, [
						c[21] ||= a("span", { class: "admin-libraries__label" }, "Type", -1),
						N.value ? (l(), i("input", {
							key: 0,
							class: "admin-libraries__input",
							value: ec.value,
							readonly: "",
							"aria-readonly": "true",
							"aria-label": "Type"
						}, null, 8, cr)) : (l(), n(ut, {
							key: 1,
							"model-value": F.value,
							options: to.value,
							label: "Type",
							"onUpdate:modelValue": oo
						}, null, 8, ["model-value", "options"])),
						N.value ? (l(), i("span", lr, "Type cannot be changed.")) : r("", !0)
					]),
					a("label", ur, [c[22] ||= a("span", { class: "admin-libraries__label" }, "Paths (one per line)", -1), ue(a("textarea", {
						"onUpdate:modelValue": c[1] ||= (e) => I.value = e,
						class: "admin-libraries__textarea",
						rows: "4",
						autocomplete: "off",
						placeholder: "/media/movies"
					}, null, 512), [[ce, I.value]])]),
					F.value === "series" ? (l(), i("div", dr, [s(dt, {
						modelValue: L.value,
						"onUpdate:modelValue": c[2] ||= (e) => L.value = e,
						label: "Each series is in its own folder"
					}, null, 8, ["modelValue"]), c[23] ||= a("span", { class: "admin-libraries__hint-text" }, " Use each top-level folder name as the series title to improve metadata matching. ", -1)])) : r("", !0),
					se(an).has(F.value) ? (l(), i("div", ei, [s(dt, {
						"model-value": R.value,
						label: "Automatically generate collections from TMDB box sets",
						"onUpdate:modelValue": il
					}, null, 8, ["model-value"]), c[24] ||= a("span", { class: "admin-libraries__hint-text" }, " When on, items that match a TMDB box set (e.g. a trilogy) are grouped into a collection during scanning. Turn it off to skip collection generation for this library. ", -1)])) : r("", !0),
					a("div", ti, [
						c[25] ||= a("span", { class: "admin-libraries__label" }, "Metadata source priority", -1),
						c[26] ||= a("p", { class: "admin-libraries__hint-text" }, " The order metadata sources are tried for this library. The first source with a value for a field wins. Leave as the default to use the server-wide order, or reorder / remove sources to override it just for this library. ", -1),
						s(rt, {
							"model-value": uc.value,
							available: lc.value,
							label: `${F.value} sources`,
							"onUpdate:modelValue": tl
						}, null, 8, [
							"model-value",
							"available",
							"label"
						])
					]),
					U.value.length ? (l(), i("div", ni, [
						c[27] ||= a("span", { class: "admin-libraries__label" }, "Artwork types", -1),
						c[28] ||= a("p", { class: "admin-libraries__hint-text" }, " Which artwork types this library downloads and stores during scan and metadata matching. Unchecked types are skipped. Leave as-is to use the defaults. ", -1),
						a("ul", ri, [(l(!0), i(e, null, oe(U.value, (e) => (l(), i("li", {
							key: e.type,
							class: "admin-libraries__imagetype"
						}, [a("label", ii, [a("input", {
							type: "checkbox",
							class: "admin-libraries__checkbox-input",
							checked: W.value[e.type] ?? !1,
							"aria-label": e.label,
							onChange: (t) => function(e, t) {
								W.value = {
									...W.value,
									[e]: t
								}, ac.value = !0;
							}(e.type, t.target.checked)
						}, null, 40, ai), a("span", oi, [a("span", si, d(e.label), 1), e.providers.length ? (l(), i("span", ci, d(e.providers.join(", ")), 1)) : r("", !0)])])]))), 128))])
					])) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(lt, {
				"model-value": G.value !== null,
				title: "Delete library",
				size: "sm",
				"onUpdate:modelValue": c[5] ||= (e) => G.value = null
			}, {
				footer: f(() => [s(h, {
					variant: "ghost",
					size: "sm",
					onClick: c[4] ||= (e) => G.value = null
				}, {
					default: f(() => [...c[33] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(h, {
					variant: "danger",
					size: "sm",
					loading: K.value,
					onClick: ul
				}, {
					default: f(() => [...c[34] ||= [o("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: f(() => [a("p", null, [
					c[30] ||= o(" Delete library ", -1),
					a("strong", null, d(G.value?.name), 1),
					c[31] ||= o(),
					ll.value === null ? (l(), i(e, { key: 1 }, [o("and every item it contains")], 64)) : (l(), i(e, { key: 0 }, [o("and all " + d(ll.value?.toLocaleString()) + " of its items", 1)], 64)),
					c[32] ||= o(" — including all watch progress, list entries and ratings? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(lt, {
				"model-value": X.value !== null,
				title: Z.value?.title ?? "",
				size: "sm",
				"onUpdate:modelValue": c[7] ||= (e) => X.value = null
			}, {
				footer: f(() => [s(h, {
					variant: "ghost",
					size: "sm",
					onClick: c[6] ||= (e) => X.value = null
				}, {
					default: f(() => [...c[35] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(h, {
					variant: Z.value?.danger ? "danger" : "solid",
					size: "sm",
					onClick: au
				}, {
					default: f(() => [o(d(Z.value?.confirmLabel ?? "Confirm"), 1)]),
					_: 1
				}, 8, ["variant"])]),
				default: f(() => [a("p", null, d(ru.value), 1)]),
				_: 1
			}, 8, ["model-value", "title"]),
			s(lt, {
				modelValue: lu.value,
				"onUpdate:modelValue": c[8] ||= (e) => lu.value = e,
				title: cu.value,
				size: "lg"
			}, {
				footer: f(() => [s(h, {
					variant: "solid",
					size: "sm",
					onClick: ed
				}, {
					default: f(() => [...c[37] ||= [o("Close", -1)]]),
					_: 1
				})]),
				default: f(() => [su.value ? (l(), i("div", li, [s(en, {
					variant: "text",
					lines: 4
				})])) : $.value.length === 0 ? (l(), n(tn, {
					key: 1,
					icon: "list",
					title: "No scans yet"
				})) : (l(), i("table", ui, [c[36] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Type"),
					a("th", { scope: "col" }, "Status"),
					a("th", { scope: "col" }, "Failed"),
					a("th", { scope: "col" }, "Queued"),
					a("th", { scope: "col" }, "Completed"),
					a("th", { scope: "col" }, "Error")
				])], -1), a("tbody", null, [(l(!0), i(e, null, oe($.value, (t) => {
					var r;
					return l(), i("tr", { key: t.id }, [
						a("td", { "data-testid": `history-type-${t.id}` }, d((r = t.type, function(e) {
							return Object.hasOwn(ao, e);
						}(r) ? ao[r] : r)), 9, di),
						a("td", null, [s(st, { tone: io(t) }, {
							default: f(() => [o(d(ro(t)), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						a("td", { "data-testid": `history-failed-${t.id}` }, [y(t) ? (l(), n(st, {
							key: 0,
							tone: "warning"
						}, {
							default: f(() => [o(d(y(t)), 1)]),
							_: 2
						}, 1024)) : (l(), i(e, { key: 1 }, [o("—")], 64))], 8, ea),
						a("td", ta, d(t.queued_at ?? ""), 1),
						a("td", na, d(t.completed_at ?? ""), 1),
						a("td", null, d(t.error ?? ""), 1)
					]);
				}), 128))])]))]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-fe2df072"]]);
export { sa as default };

//# sourceMappingURL=LibrariesPage-BddxgLrY.js.map