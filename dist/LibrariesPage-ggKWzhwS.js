import { t as e } from "./client-CeOWigCl.js";
import { n as t, t as n } from "./libraries-9v0loe9q.js";
import { c as r, f as i } from "./messages-DJWXoUr6.js";
import { n as ee, t as te } from "./metadata-sources-Djm01JR2.js";
import { t as ne } from "./useToastStore-C4gUSEOn.js";
import { r as a } from "./wireErrors-D3U4fL0a.js";
import { t as re } from "./useSequencedFetch-0ec7MUMi.js";
import { t as ie } from "./Badge-Ig175Oq8.js";
import { t as o } from "./Button-BL2R8l_1.js";
import { t as ae } from "./Menu-BcGYL6yt.js";
import { t as oe } from "./Modal-riQDi8kI.js";
import { t as se } from "./Select-BGUgQWBn.js";
import { t as ce } from "./Switch-xzyOIQ1p.js";
import { t as le } from "./Skeleton-DZ88oZf2.js";
import { t as ue } from "./EmptyState-Bb6NljWZ.js";
import { t as de } from "./PageHint-C5JRxIfZ.js";
import { t as fe } from "./helpLinks-Bdocw1Yg.js";
import { Fragment as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createStaticVNode as pe, createTextVNode as p, createVNode as m, defineComponent as me, inject as he, normalizeClass as ge, normalizeStyle as _e, onBeforeUnmount as ve, onMounted as ye, openBlock as h, ref as g, renderList as be, toDisplayString as _, unref as xe, vModelText as Se, watch as Ce, withCtx as v, withDirectives as we, withModifiers as Te } from "vue";
// src/pages/admin/LibrariesPage.vue?vue&type=script&setup=true&lang.ts
var Ee = {
	class: "admin-libraries",
	"aria-labelledby": "libraries-heading"
}, De = { class: "admin-libraries__head" }, Oe = {
	key: 0,
	class: "admin-libraries__skel"
}, ke = {
	key: 3,
	class: "admin-libraries__table",
	"aria-label": "Libraries"
}, Ae = ["data-stale", "data-testid"], je = {
	key: 0,
	class: "admin-libraries__error"
}, Me = ["data-testid"], Ne = ["aria-valuenow", "aria-label"], Pe = { class: "admin-libraries__progress-meta" }, Fe = {
	key: 0,
	class: "admin-libraries__progress-file"
}, Ie = ["data-testid"], Le = { class: "admin-libraries__actions" }, Re = { class: "admin-libraries__field" }, ze = { class: "admin-libraries__field" }, Be = ["value"], Ve = {
	key: 2,
	class: "admin-libraries__hint-text"
}, He = { class: "admin-libraries__field" }, Ue = {
	key: 0,
	class: "admin-libraries__field"
}, We = {
	key: 1,
	class: "admin-libraries__field"
}, Ge = { class: "admin-libraries__field" }, Ke = {
	key: 2,
	class: "admin-libraries__field"
}, qe = {
	class: "admin-libraries__imagetypes",
	role: "group",
	"aria-label": "Artwork types"
}, Je = { class: "admin-libraries__checkbox" }, Ye = [
	"checked",
	"aria-label",
	"onChange"
], Xe = { class: "admin-libraries__checkbox-text" }, Ze = { class: "admin-libraries__checkbox-label" }, Qe = {
	key: 0,
	class: "admin-libraries__checkbox-providers"
}, $e = {
	key: 0,
	class: "admin-libraries__skel"
}, et = {
	key: 2,
	class: "admin-libraries__table",
	"aria-label": "Scan history"
}, tt = ["data-testid"], nt = ["data-testid"], rt = { class: "admin-libraries__date" }, it = { class: "admin-libraries__date" }, at = 2e3, ot = 3, st = 1e4, ct = /*#__PURE__*/ i(/* @__PURE__ */ me({
	__name: "LibrariesPage",
	props: {
		client: {},
		pollIntervalMs: {}
	},
	setup(i) {
		let me = /* @__PURE__ */ new Set([
			"movie",
			"series",
			"video",
			"photo",
			"book",
			"audiobook"
		]), ct = i, lt = he("apiBase", ""), y = he("phlixConfig", null), ut = c(() => typeof lt == "string" ? lt : lt?.value ?? ""), dt = ct.client ?? new e({ baseUrl: ut.value }), b = new n(dt), ft = new te(dt), x = ne(), pt = c(() => ct.pollIntervalMs ?? at), mt = c(() => t.map((e) => ({
			value: e,
			label: e
		})));
		function ht(e) {
			return e === "completed" || e === "failed";
		}
		function gt(e) {
			if (!e) return "Idle";
			switch (e.status) {
				case "queued": return "Queued";
				case "running": return "Running";
				case "completed": return "Completed";
				case "failed": return "Failed";
				default: return e.status;
			}
		}
		function _t(e) {
			if (!e) return "neutral";
			switch (e.status) {
				case "queued":
				case "running": return "info";
				case "completed": return "success";
				case "failed": return "error";
				default: return "neutral";
			}
		}
		let vt = {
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
		function yt(e) {
			return Object.hasOwn(vt, e);
		}
		function bt(e) {
			return yt(e) ? vt[e] : e;
		}
		function xt(e) {
			let n = String(e), r = t.find((e) => e === n);
			r && (L.value = r);
		}
		function S(e) {
			let t = e?.items_failed ?? 0;
			return !Number.isFinite(t) || t <= 0 ? "" : `${r(t, "file", "files")} could not be indexed`;
		}
		function St(e) {
			return !!e && e.status === "running" && (e.items_found ?? 0) > 0;
		}
		function Ct(e) {
			if (!St(e) || !e) return 0;
			let t = e.items_updated / e.items_found * 100;
			return Math.max(0, Math.min(100, Math.round(t)));
		}
		function wt(e) {
			return e ? `${e.items_updated} / ${e.items_found}` : "";
		}
		function Tt(e) {
			let t = e?.current_path;
			if (!t) return "";
			let n = t.split("/");
			return n[n.length - 1] || t;
		}
		let Et = g([]), Dt = g(!0), C = g(null), w = g({}), T = {}, E = /* @__PURE__ */ new Set(), Ot = {}, D = {}, O = /* @__PURE__ */ new Set(), k = g({}), A = !1;
		function kt(e, t) {
			!!k.value[e] !== t && (k.value = {
				...k.value,
				[e]: t
			});
		}
		function j(e) {
			let t = D[e];
			t !== void 0 && (clearTimeout(t), delete D[e]);
		}
		function At(e) {
			let t = T[e];
			t !== void 0 && (clearInterval(t), delete T[e]);
		}
		function jt(e) {
			At(e), j(e), E.delete(e), O.delete(e);
		}
		function Mt(e) {
			A || D[e] === void 0 && (D[e] = setTimeout(() => {
				delete D[e], Pt(e);
			}, st));
		}
		function Nt(e) {
			let t = (Ot[e] ?? 0) + 1;
			Ot[e] = t, kt(e, !0), At(e), t >= ot ? jt(e) : Mt(e);
		}
		async function Pt(e) {
			if (!A) try {
				let t = await b.scanStatus(e);
				if (A) return;
				w.value = {
					...w.value,
					[e]: t
				}, Ot[e] = 0, kt(e, !1), j(e), t === null || ht(t.status) ? jt(e) : M(e);
			} catch {
				if (A) return;
				Nt(e);
			}
		}
		function M(e) {
			A || T[e] === void 0 && (T[e] = setInterval(() => {
				Pt(e);
			}, pt.value));
		}
		function Ft() {
			for (let e of Object.keys(T)) At(e), E.add(e);
			for (let e of Object.keys(D)) j(e), O.add(e);
		}
		function It() {
			if (!A) {
				for (let e of E) M(e);
				E.clear();
				for (let e of O) Mt(e);
				O.clear();
			}
		}
		function Lt() {
			A || (document.hidden ? Ft() : It());
		}
		async function N() {
			if (!A) {
				Dt.value = !0, C.value = null;
				try {
					let e = await b.list();
					if (A) return;
					Et.value = e, qt(e), await Promise.all(e.map(async (e) => {
						try {
							let t = await b.scanStatus(e.id);
							if (A) return;
							w.value = {
								...w.value,
								[e.id]: t
							}, t !== null && !ht(t.status) && M(e.id);
						} catch {}
					}));
				} catch (e) {
					if (A) return;
					C.value = a(e, "Failed to load libraries.", y?.locale), x.error(C.value);
				} finally {
					A || (Dt.value = !1);
				}
			}
		}
		let P = g(!1), F = g(null), I = g(""), L = g(t[0]), R = g(""), z = g(!1), B = g(!0), Rt = g(!1), zt = g(!1), Bt = c(() => F.value ? "Edit library" : "Add library"), Vt = c(() => F.value ? String(F.value.type) : L.value), V = g([]), H = g([]), U = g(!1), Ht = g({}), Ut = c(() => F.value ? String(F.value.type) : L.value);
		function Wt(e, t, n) {
			let r = { ...e };
			return n.length ? r[t] = n : delete r[t], Object.keys(r).length ? r : null;
		}
		let Gt = g(!1), W = g([]), G = g({}), Kt = g(!1);
		function qt(e) {
			let t = e.find((e) => Array.isArray(e.image_types?.available) && e.image_types.available.length > 0);
			t?.image_types?.available && (W.value = t.image_types.available);
		}
		function Jt(e) {
			let t = e?.image_types?.available ?? W.value;
			t.length && (W.value = t);
			let n = e?.image_types?.enabled ?? W.value.filter((e) => e.default).map((e) => e.type), r = {};
			for (let e of W.value) r[e.type] = n.includes(e.type);
			G.value = r, Kt.value = !1;
		}
		function Yt(e, t) {
			G.value = {
				...G.value,
				[e]: t
			}, Kt.value = !0;
		}
		let Xt = [
			"imdb",
			"tmdb",
			"tvdb"
		], Zt = c(() => L.value === "music" ? V.value.filter((e) => !Xt.includes(e)) : V.value), Qt = c(() => H.value.filter((e) => Zt.value.includes(e)));
		async function $t() {
			if (!Gt.value) {
				Gt.value = !0;
				try {
					V.value = await ft.listSources();
				} catch {
					V.value = [];
				}
			}
		}
		function en(e) {
			let t = e?.options?.metadata_priority, n = t && typeof t == "object" && !Array.isArray(t) ? t : {};
			Ht.value = { ...n };
			let r = e ? String(e.type) : L.value, i = Array.isArray(n[r]) ? n[r].filter((e) => typeof e == "string") : [];
			H.value = i.length ? i : V.value.slice(), U.value = !1;
		}
		function tn(e) {
			H.value = e, U.value = !0;
		}
		Ce(V, () => {
			P.value && !U.value && H.value.length === 0 && (H.value = V.value.slice());
		});
		function nn(e) {
			return typeof e == "boolean" ? e : typeof e == "number" ? e === 1 : typeof e == "string" && [
				"1",
				"true",
				"yes",
				"on"
			].includes(e.trim().toLowerCase());
		}
		function rn(e) {
			B.value = !e?.auto_collections || nn(e.auto_collections.enabled), Rt.value = !1;
		}
		function an(e) {
			B.value = e, Rt.value = !0;
		}
		function on() {
			return R.value.split("\n").map((e) => e.trim()).filter((e) => e.length > 0);
		}
		function sn() {
			F.value = null, I.value = "", L.value = t[0], R.value = "", z.value = !1, en(null), Jt(null), rn(null), P.value = !0;
		}
		function cn(e) {
			F.value = e, I.value = e.name;
			let n = t.find((t) => t === e.type);
			L.value = n ?? t[0], R.value = e.paths?.join("\n") ?? "", z.value = nn(e.options?.series_per_directory), en(e), Jt(e), rn(e), P.value = !0;
		}
		function ln() {
			P.value = !1, F.value = null;
		}
		async function un() {
			if (!I.value.trim()) {
				x.error("Name is required.");
				return;
			}
			let e = on();
			if (e.length === 0) x.error("Select at least one path.");
			else {
				zt.value = !0;
				try {
					let t = F.value, n = L.value === "series", r = me.has(L.value);
					if (t) {
						let i = {
							name: I.value,
							paths: e
						};
						n && (i.series_per_directory = z.value), U.value && (i.metadata_priority = Wt(Ht.value, Ut.value, H.value)), Kt.value && (i.image_types = { ...G.value }), r && Rt.value && (i.autoCollections = B.value), await b.update(t.id, i), x.success("Library updated.");
					} else {
						let t = {
							name: I.value,
							type: L.value,
							paths: e
						};
						n && (t.series_per_directory = z.value), U.value && (t.metadata_priority = H.value.length ? { [L.value]: H.value } : null), Kt.value && (t.image_types = { ...G.value }), r && Rt.value && (t.autoCollections = B.value);
						let i = await b.create(t);
						x.success(i.message || "Library created.");
					}
					ln(), await N();
				} catch (e) {
					x.error(a(e, "Failed to save library.", y?.locale));
				} finally {
					zt.value = !1;
				}
			}
		}
		let K = g(null), dn = g(!1), fn = c(() => {
			let e = K.value?.item_count;
			return typeof e == "number" && Number.isInteger(e) && e >= 0 ? e : null;
		});
		async function pn() {
			let e = K.value;
			if (e && !dn.value) {
				dn.value = !0;
				try {
					await b.remove(e.id), x.success("Library deleted."), K.value = null, await N();
				} catch (e) {
					x.error(a(e, "Failed to delete library.", y?.locale)), K.value = null;
				} finally {
					dn.value = !1;
				}
			}
		}
		function mn(e, t) {
			switch (t) {
				case "scan": return b.scan(e.id);
				case "rescan": return b.rescan(e.id);
				case "metadata": return b.matchMetadata(e.id);
				case "refresh-metadata": return b.refreshMetadata(e.id);
				case "prune": return b.prune(e.id);
				case "clear-metadata": return b.clearMetadata(e.id);
				case "clear-artwork": return b.clearArtwork(e.id);
				case "delete-all": return b.deleteAll(e.id);
				case "regenerate-assets": return b.regenerateAssets(e.id);
			}
		}
		function hn(e, t) {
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
		let q = g(/* @__PURE__ */ new Set());
		function gn(e, t) {
			return `${e.id}:${t}`;
		}
		function J(e, t) {
			return q.value.has(gn(e, t));
		}
		async function Y(e, t) {
			let n = gn(e, t);
			if (!q.value.has(n)) {
				q.value = new Set(q.value).add(n);
				try {
					let n = await mn(e, t);
					if (A) return;
					x.success(n.message || hn(t, n.job_id)), j(e.id), Ot[e.id] = 0, kt(e.id, !1);
					let r = w.value[e.id];
					w.value = {
						...w.value,
						[e.id]: r ? {
							...r,
							status: "queued"
						} : null
					}, M(e.id), Pt(e.id);
				} catch (e) {
					if (A) return;
					x.error(a(e, "Failed to queue operation.", y?.locale));
				} finally {
					let e = new Set(q.value);
					e.delete(n), q.value = e;
				}
			}
		}
		let _n = {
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
		}, X = g(null), Z = c(() => X.value ? _n[X.value.op] : null), vn = c(() => X.value && Z.value ? Z.value.message.replace("{name}", X.value.lib.name) : "");
		function yn(e, t) {
			X.value = {
				lib: e,
				op: t
			};
		}
		async function bn() {
			let e = X.value;
			e && (X.value = null, await Y(e.lib, e.op));
		}
		function xn(e) {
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
					onClick: () => yn(e, "prune")
				},
				{
					label: "Regenerate media assets",
					disabled: J(e, "regenerate-assets"),
					onClick: () => void Y(e, "regenerate-assets")
				},
				{
					label: "Clear metadata",
					onClick: () => yn(e, "clear-metadata")
				},
				{
					label: "Clear cached artwork",
					onClick: () => yn(e, "clear-artwork")
				},
				{
					label: "Delete all items",
					danger: !0,
					onClick: () => yn(e, "delete-all")
				},
				{
					label: "Delete",
					danger: !0,
					onClick: () => {
						K.value = e;
					}
				}
			];
		}
		let Q = g(null), $ = g([]), Sn = g(!1), Cn = c(() => Q.value ? `Scan history — ${Q.value.name}` : "Scan history"), wn = c({
			get: () => Q.value !== null,
			set: (e) => {
				e || Dn();
			}
		}), Tn = re();
		async function En(e) {
			Q.value = e, $.value = [], Sn.value = !0, await Tn.run(() => b.scanHistory(e.id), {
				apply: (e) => {
					$.value = e;
				},
				fail: (e) => {
					x.error(a(e, "Failed to load history.", y?.locale));
				},
				settle: () => {
					Sn.value = !1;
				}
			});
		}
		function Dn() {
			Q.value = null, $.value = [];
		}
		return ye(() => {
			$t(), N(), typeof document < "u" && document.addEventListener("visibilitychange", Lt);
		}), ve(() => {
			A = !0;
			for (let e of Object.keys(T)) clearInterval(T[e]), delete T[e];
			for (let e of Object.keys(D)) clearTimeout(D[e]), delete D[e];
			E.clear(), O.clear(), typeof document < "u" && document.removeEventListener("visibilitychange", Lt);
		}), (e, t) => (h(), d("section", Ee, [
			f("header", De, [t[10] ||= f("h1", {
				id: "libraries-heading",
				class: "admin-libraries__title"
			}, "Libraries", -1), m(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: sn
			}, {
				default: v(() => [...t[9] ||= [p("Add library", -1)]]),
				_: 1
			})]),
			m(de, {
				links: xe(fe).libraries.links,
				details: xe(fe).libraries.details
			}, {
				default: v(() => [...t[11] ||= [
					p(" Each library has a set of operations for keeping it in sync with disk and with online metadata. A live percentage is shown while any of them run. Expand ", -1),
					f("strong", null, "“What do these operations do?”", -1),
					p(" below for when to use each. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			t[38] ||= pe("<details class=\"admin-libraries__help\" open data-v-2c37f995><summary class=\"admin-libraries__help-summary\" data-v-2c37f995>What do these operations do?</summary><dl class=\"admin-libraries__help-list\" data-v-2c37f995><dt data-v-2c37f995>Scan</dt><dd data-v-2c37f995> Imports new and changed files from disk, keeping every existing item along with its posters, watch progress and list entries. Does <em data-v-2c37f995>not</em> contact TMDB/IMDB. Run it after you add, rename or remove media. </dd><dt data-v-2c37f995>Match metadata</dt><dd data-v-2c37f995> Fetches TMDB/IMDB details and artwork <em data-v-2c37f995>only</em> for items that don’t have metadata yet — already-matched items are skipped. Run it after a Scan to fill in the new items. </dd><dt data-v-2c37f995>Recheck all metadata</dt><dd data-v-2c37f995> Forces a fresh metadata fetch for <em data-v-2c37f995>every</em> item: updates existing entries and backfills newly-tracked fields (episode stills, trailers, logos, certifications). Use it after a metadata feature update or to refresh stale data. </dd><dt data-v-2c37f995>Rescan</dt><dd data-v-2c37f995> Re-scans from disk and prunes only the items whose files are truly gone. <strong data-v-2c37f995>Non-destructive</strong> — surviving items keep their watch progress, list entries and metadata, and an unmounted drive won’t wipe the library. Use it to repair a library that has drifted out of sync. </dd><dt data-v-2c37f995>Prune removed</dt><dd data-v-2c37f995> Removes only the items whose files no longer exist, without a full rescan. </dd><dt data-v-2c37f995>Regenerate media assets</dt><dd data-v-2c37f995> Re-creates the file-based media assets (chapter thumbnails, trickplay sprite, Roku BIF) for the library’s existing items. <strong data-v-2c37f995>Idempotent</strong> — firing it while a regeneration is already queued is a no-op success, not an error. </dd><dt data-v-2c37f995>Clear metadata</dt><dd data-v-2c37f995> Resets items to filesystem basics (the items and your watch data are kept) so a later Match metadata can re-fetch cleanly. </dd><dt data-v-2c37f995>Clear cached artwork</dt><dd data-v-2c37f995> Deletes locally cached images to free disk space; they are re-downloaded on the next metadata match. </dd><dt class=\"admin-libraries__help-danger\" data-v-2c37f995>Delete all items</dt><dd data-v-2c37f995><strong data-v-2c37f995>Destructive.</strong> Removes every item in the library <em data-v-2c37f995>and</em> its watch progress, list entries and ratings. Only use this for a full reset. </dd></dl></details>", 1),
			Dt.value ? (h(), d("div", Oe, [m(le, {
				variant: "text",
				lines: 6
			})])) : C.value ? (h(), l(ue, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load libraries",
				description: C.value
			}, {
				actions: v(() => [m(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: N
				}, {
					default: v(() => [...t[12] ||= [p("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : Et.value.length === 0 ? (h(), l(ue, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add one to get started."
			}, {
				actions: v(() => [m(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: sn
				}, {
					default: v(() => [...t[13] ||= [p("Add library", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (h(), d("table", ke, [t[19] ||= f("thead", null, [f("tr", null, [
				f("th", { scope: "col" }, "Name"),
				f("th", { scope: "col" }, "Type"),
				f("th", { scope: "col" }, "Paths"),
				f("th", { scope: "col" }, "Status"),
				f("th", {
					scope: "col",
					class: "admin-libraries__actions-col"
				}, "Actions")
			])], -1), f("tbody", null, [(h(!0), d(s, null, be(Et.value, (e) => (h(), d("tr", { key: e.id }, [
				f("td", null, _(e.name), 1),
				f("td", null, _(e.type), 1),
				f("td", null, _(e.paths?.length ?? 0) + " paths", 1),
				f("td", null, [f("span", {
					class: ge(["admin-libraries__status", { "admin-libraries__status--stale": k.value[e.id] === !0 }]),
					"data-stale": k.value[e.id] === !0 ? "true" : "false",
					"data-testid": `status-${e.id}`
				}, [
					m(ie, { tone: _t(w.value[e.id]) }, {
						default: v(() => [p(_(gt(w.value[e.id])), 1)]),
						_: 2
					}, 1032, ["tone"]),
					w.value[e.id]?.status === "failed" && w.value[e.id]?.error ? (h(), d("span", je, _(w.value[e.id]?.error), 1)) : St(w.value[e.id]) ? (h(), d("span", {
						key: 1,
						class: "admin-libraries__progress",
						"data-testid": `progress-${e.id}`
					}, [
						f("span", {
							class: "admin-libraries__progress-bar",
							role: "progressbar",
							"aria-valuenow": Ct(w.value[e.id]),
							"aria-valuemin": "0",
							"aria-valuemax": "100",
							"aria-label": `Scan progress for ${e.name}`
						}, [f("span", {
							class: "admin-libraries__progress-fill",
							style: _e({ width: Ct(w.value[e.id]) + "%" })
						}, null, 4)], 8, Ne),
						f("span", Pe, _(Ct(w.value[e.id])) + "% · " + _(wt(w.value[e.id])), 1),
						Tt(w.value[e.id]) ? (h(), d("span", Fe, _(Tt(w.value[e.id])), 1)) : u("", !0)
					], 8, Me)) : u("", !0),
					S(w.value[e.id]) ? (h(), d("span", {
						key: 2,
						class: "admin-libraries__failed",
						"data-testid": `failed-${e.id}`,
						role: "status"
					}, [m(ie, { tone: "warning" }, {
						default: v(() => [p(_(S(w.value[e.id])), 1)]),
						_: 2
					}, 1024)], 8, Ie)) : u("", !0)
				], 10, Ae)]),
				f("td", null, [f("div", Le, [
					m(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => cn(e)
					}, {
						default: v(() => [...t[14] ||= [p(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					m(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Scan ${e.name}`,
						disabled: J(e, "scan"),
						onClick: (t) => Y(e, "scan")
					}, {
						default: v(() => [...t[15] ||= [p(" Scan ", -1)]]),
						_: 1
					}, 8, [
						"aria-label",
						"disabled",
						"onClick"
					]),
					m(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Match metadata for ${e.name}`,
						disabled: J(e, "metadata"),
						onClick: (t) => Y(e, "metadata")
					}, {
						default: v(() => [...t[16] ||= [p(" Match metadata ", -1)]]),
						_: 1
					}, 8, [
						"aria-label",
						"disabled",
						"onClick"
					]),
					m(ae, { items: xn(e) }, {
						default: v(() => [m(o, {
							variant: "ghost",
							size: "sm",
							"right-icon": "chevron-down",
							"aria-label": `More actions for ${e.name}`
						}, {
							default: v(() => [...t[17] ||= [p(" More ", -1)]]),
							_: 1
						}, 8, ["aria-label"])]),
						_: 2
					}, 1032, ["items"]),
					m(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `History for ${e.name}`,
						onClick: (t) => En(e)
					}, {
						default: v(() => [...t[18] ||= [p(" History ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])),
			m(oe, {
				modelValue: P.value,
				"onUpdate:modelValue": t[3] ||= (e) => P.value = e,
				title: Bt.value,
				onClose: ln
			}, {
				footer: v(() => [m(o, {
					variant: "ghost",
					size: "sm",
					onClick: ln
				}, {
					default: v(() => [...t[29] ||= [p("Cancel", -1)]]),
					_: 1
				}), m(o, {
					variant: "solid",
					size: "sm",
					loading: zt.value,
					onClick: un
				}, {
					default: v(() => [p(_(F.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: v(() => [f("form", {
					class: "admin-libraries__form",
					onSubmit: Te(un, ["prevent"])
				}, [
					f("label", Re, [t[20] ||= f("span", { class: "admin-libraries__label" }, "Name", -1), we(f("input", {
						"onUpdate:modelValue": t[0] ||= (e) => I.value = e,
						type: "text",
						class: "admin-libraries__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[Se, I.value]])]),
					f("div", ze, [
						t[21] ||= f("span", { class: "admin-libraries__label" }, "Type", -1),
						F.value ? (h(), d("input", {
							key: 0,
							class: "admin-libraries__input",
							value: Vt.value,
							readonly: "",
							"aria-readonly": "true",
							"aria-label": "Type"
						}, null, 8, Be)) : (h(), l(se, {
							key: 1,
							"model-value": L.value,
							options: mt.value,
							label: "Type",
							"onUpdate:modelValue": xt
						}, null, 8, ["model-value", "options"])),
						F.value ? (h(), d("span", Ve, "Type cannot be changed.")) : u("", !0)
					]),
					f("label", He, [t[22] ||= f("span", { class: "admin-libraries__label" }, "Paths (one per line)", -1), we(f("textarea", {
						"onUpdate:modelValue": t[1] ||= (e) => R.value = e,
						class: "admin-libraries__textarea",
						rows: "4",
						autocomplete: "off",
						placeholder: "/media/movies"
					}, null, 512), [[Se, R.value]])]),
					L.value === "series" ? (h(), d("div", Ue, [m(ce, {
						modelValue: z.value,
						"onUpdate:modelValue": t[2] ||= (e) => z.value = e,
						label: "Each series is in its own folder"
					}, null, 8, ["modelValue"]), t[23] ||= f("span", { class: "admin-libraries__hint-text" }, " Use each top-level folder name as the series title to improve metadata matching. ", -1)])) : u("", !0),
					xe(me).has(L.value) ? (h(), d("div", We, [m(ce, {
						"model-value": B.value,
						label: "Automatically generate collections from TMDB box sets",
						"onUpdate:modelValue": an
					}, null, 8, ["model-value"]), t[24] ||= f("span", { class: "admin-libraries__hint-text" }, " When on, items that match a TMDB box set (e.g. a trilogy) are grouped into a collection during scanning. Turn it off to skip collection generation for this library. ", -1)])) : u("", !0),
					f("div", Ge, [
						t[25] ||= f("span", { class: "admin-libraries__label" }, "Metadata source priority", -1),
						t[26] ||= f("p", { class: "admin-libraries__hint-text" }, " The order metadata sources are tried for this library. The first source with a value for a field wins. Leave as the default to use the server-wide order, or reorder / remove sources to override it just for this library. ", -1),
						m(ee, {
							"model-value": Qt.value,
							available: Zt.value,
							label: `${L.value} sources`,
							"onUpdate:modelValue": tn
						}, null, 8, [
							"model-value",
							"available",
							"label"
						])
					]),
					W.value.length ? (h(), d("div", Ke, [
						t[27] ||= f("span", { class: "admin-libraries__label" }, "Artwork types", -1),
						t[28] ||= f("p", { class: "admin-libraries__hint-text" }, " Which artwork types this library downloads and stores during scan and metadata matching. Unchecked types are skipped. Leave as-is to use the defaults. ", -1),
						f("ul", qe, [(h(!0), d(s, null, be(W.value, (e) => (h(), d("li", {
							key: e.type,
							class: "admin-libraries__imagetype"
						}, [f("label", Je, [f("input", {
							type: "checkbox",
							class: "admin-libraries__checkbox-input",
							checked: G.value[e.type] ?? !1,
							"aria-label": e.label,
							onChange: (t) => Yt(e.type, t.target.checked)
						}, null, 40, Ye), f("span", Xe, [f("span", Ze, _(e.label), 1), e.providers.length ? (h(), d("span", Qe, _(e.providers.join(", ")), 1)) : u("", !0)])])]))), 128))])
					])) : u("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			m(oe, {
				"model-value": K.value !== null,
				title: "Delete library",
				size: "sm",
				"onUpdate:modelValue": t[5] ||= (e) => K.value = null
			}, {
				footer: v(() => [m(o, {
					variant: "ghost",
					size: "sm",
					onClick: t[4] ||= (e) => K.value = null
				}, {
					default: v(() => [...t[33] ||= [p("Cancel", -1)]]),
					_: 1
				}), m(o, {
					variant: "danger",
					size: "sm",
					loading: dn.value,
					onClick: pn
				}, {
					default: v(() => [...t[34] ||= [p("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: v(() => [f("p", null, [
					t[30] ||= p(" Delete library ", -1),
					f("strong", null, _(K.value?.name), 1),
					t[31] ||= p(),
					fn.value === null ? (h(), d(s, { key: 1 }, [p("and every item it contains")], 64)) : (h(), d(s, { key: 0 }, [p("and all " + _(fn.value?.toLocaleString()) + " of its items", 1)], 64)),
					t[32] ||= p(" — including all watch progress, list entries and ratings? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			m(oe, {
				"model-value": X.value !== null,
				title: Z.value?.title ?? "",
				size: "sm",
				"onUpdate:modelValue": t[7] ||= (e) => X.value = null
			}, {
				footer: v(() => [m(o, {
					variant: "ghost",
					size: "sm",
					onClick: t[6] ||= (e) => X.value = null
				}, {
					default: v(() => [...t[35] ||= [p("Cancel", -1)]]),
					_: 1
				}), m(o, {
					variant: Z.value?.danger ? "danger" : "solid",
					size: "sm",
					onClick: bn
				}, {
					default: v(() => [p(_(Z.value?.confirmLabel ?? "Confirm"), 1)]),
					_: 1
				}, 8, ["variant"])]),
				default: v(() => [f("p", null, _(vn.value), 1)]),
				_: 1
			}, 8, ["model-value", "title"]),
			m(oe, {
				modelValue: wn.value,
				"onUpdate:modelValue": t[8] ||= (e) => wn.value = e,
				title: Cn.value,
				size: "lg"
			}, {
				footer: v(() => [m(o, {
					variant: "solid",
					size: "sm",
					onClick: Dn
				}, {
					default: v(() => [...t[37] ||= [p("Close", -1)]]),
					_: 1
				})]),
				default: v(() => [Sn.value ? (h(), d("div", $e, [m(le, {
					variant: "text",
					lines: 4
				})])) : $.value.length === 0 ? (h(), l(ue, {
					key: 1,
					icon: "list",
					title: "No scans yet"
				})) : (h(), d("table", et, [t[36] ||= f("thead", null, [f("tr", null, [
					f("th", { scope: "col" }, "Type"),
					f("th", { scope: "col" }, "Status"),
					f("th", { scope: "col" }, "Failed"),
					f("th", { scope: "col" }, "Queued"),
					f("th", { scope: "col" }, "Completed"),
					f("th", { scope: "col" }, "Error")
				])], -1), f("tbody", null, [(h(!0), d(s, null, be($.value, (e) => (h(), d("tr", { key: e.id }, [
					f("td", { "data-testid": `history-type-${e.id}` }, _(bt(e.type)), 9, tt),
					f("td", null, [m(ie, { tone: _t(e) }, {
						default: v(() => [p(_(gt(e)), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					f("td", { "data-testid": `history-failed-${e.id}` }, [S(e) ? (h(), l(ie, {
						key: 0,
						tone: "warning"
					}, {
						default: v(() => [p(_(S(e)), 1)]),
						_: 2
					}, 1024)) : (h(), d(s, { key: 1 }, [p("—")], 64))], 8, nt),
					f("td", rt, _(e.queued_at ?? ""), 1),
					f("td", it, _(e.completed_at ?? ""), 1),
					f("td", null, _(e.error ?? ""), 1)
				]))), 128))])]))]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-2c37f995"]]);
export { ct as default };

//# sourceMappingURL=LibrariesPage-ggKWzhwS.js.map