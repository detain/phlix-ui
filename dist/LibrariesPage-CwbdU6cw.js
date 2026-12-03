import { F as e, t } from "./client-CUJH-9ca.js";
import { n, t as r } from "./libraries-DgtK5E2S.js";
import { c as i, f as ee } from "./messages-Ca6dwCDv.js";
import { n as te, t as ne } from "./metadata-sources-D9ignIeI.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { t as ie } from "./useSequencedFetch-0ec7MUMi.js";
import { t as a } from "./Badge-DFbUExY4.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { t as ae } from "./Menu-wFK1xc2t.js";
import { t as s } from "./Modal-DLTjSKBY.js";
import { t as oe } from "./Select-DOecifi6.js";
import { t as se } from "./Switch-BfBVqF_w.js";
import { t as ce } from "./Skeleton-D_aTkTGr.js";
import { t as le } from "./EmptyState-Cz57Fqfn.js";
import { t as ue } from "./PageHint-7S_d7nxC.js";
import { t as de } from "./helpLinks-3xhEuW25.js";
import { Fragment as c, computed as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createStaticVNode as fe, createTextVNode as m, createVNode as h, defineComponent as pe, inject as me, normalizeClass as he, normalizeStyle as ge, onBeforeUnmount as _e, onMounted as ve, openBlock as g, ref as _, renderList as ye, toDisplayString as v, unref as be, vModelText as xe, watch as Se, withCtx as y, withDirectives as Ce, withModifiers as we } from "vue";
// src/pages/admin/LibrariesPage.vue?vue&type=script&setup=true&lang.ts
var Te = {
	class: "admin-libraries",
	"aria-labelledby": "libraries-heading"
}, Ee = { class: "admin-libraries__head" }, De = {
	key: 0,
	class: "admin-libraries__skel"
}, Oe = {
	key: 3,
	class: "admin-libraries__table",
	"aria-label": "Libraries"
}, ke = ["data-stale", "data-testid"], Ae = {
	key: 0,
	class: "admin-libraries__error"
}, je = ["data-testid"], Me = ["aria-valuenow", "aria-label"], Ne = { class: "admin-libraries__progress-meta" }, Pe = {
	key: 0,
	class: "admin-libraries__progress-file"
}, Fe = ["data-testid"], Ie = { class: "admin-libraries__actions" }, Le = { class: "admin-libraries__field" }, Re = { class: "admin-libraries__field" }, ze = ["value"], Be = {
	key: 2,
	class: "admin-libraries__hint-text"
}, Ve = { class: "admin-libraries__field" }, He = {
	key: 0,
	class: "admin-libraries__field"
}, Ue = {
	key: 1,
	class: "admin-libraries__field"
}, We = { class: "admin-libraries__field" }, Ge = {
	key: 2,
	class: "admin-libraries__field"
}, Ke = {
	class: "admin-libraries__imagetypes",
	role: "group",
	"aria-label": "Artwork types"
}, qe = { class: "admin-libraries__checkbox" }, Je = [
	"checked",
	"aria-label",
	"onChange"
], Ye = { class: "admin-libraries__checkbox-text" }, Xe = { class: "admin-libraries__checkbox-label" }, Ze = {
	key: 0,
	class: "admin-libraries__checkbox-providers"
}, Qe = {
	key: 0,
	class: "admin-libraries__skel"
}, $e = {
	key: 2,
	class: "admin-libraries__table",
	"aria-label": "Scan history"
}, et = ["data-testid"], tt = ["data-testid"], nt = { class: "admin-libraries__date" }, rt = { class: "admin-libraries__date" }, it = 2e3, at = 3, ot = 1e4, st = /*#__PURE__*/ ee(/* @__PURE__ */ pe({
	__name: "LibrariesPage",
	props: {
		client: {},
		pollIntervalMs: {}
	},
	setup(ee) {
		let pe = /* @__PURE__ */ new Set([
			"movie",
			"series",
			"video",
			"photo",
			"book",
			"audiobook"
		]), st = ee, ct = me("apiBase", ""), lt = l(() => typeof ct == "string" ? ct : ct?.value ?? ""), ut = st.client ?? new t({ baseUrl: lt.value }), b = new r(ut), dt = new ne(ut), x = re(), ft = l(() => st.pollIntervalMs ?? it), pt = l(() => n.map((e) => ({
			value: e,
			label: e
		})));
		function mt(e) {
			return e === "completed" || e === "failed";
		}
		function ht(e) {
			if (!e) return "Idle";
			switch (e.status) {
				case "queued": return "Queued";
				case "running": return "Running";
				case "completed": return "Completed";
				case "failed": return "Failed";
				default: return e.status;
			}
		}
		function gt(e) {
			if (!e) return "neutral";
			switch (e.status) {
				case "queued":
				case "running": return "info";
				case "completed": return "success";
				case "failed": return "error";
				default: return "neutral";
			}
		}
		let _t = {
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
		function vt(e) {
			return Object.hasOwn(_t, e);
		}
		function yt(e) {
			return vt(e) ? _t[e] : e;
		}
		function bt(e) {
			let t = String(e), r = n.find((e) => e === t);
			r && (F.value = r);
		}
		function S(e) {
			let t = e?.items_failed ?? 0;
			return !Number.isFinite(t) || t <= 0 ? "" : `${i(t, "file", "files")} could not be indexed`;
		}
		function xt(e) {
			return !!e && e.status === "running" && (e.items_found ?? 0) > 0;
		}
		function St(e) {
			if (!xt(e) || !e) return 0;
			let t = e.items_updated / e.items_found * 100;
			return Math.max(0, Math.min(100, Math.round(t)));
		}
		function Ct(e) {
			return e ? `${e.items_updated} / ${e.items_found}` : "";
		}
		function wt(e) {
			let t = e?.current_path;
			if (!t) return "";
			let n = t.split("/");
			return n[n.length - 1] || t;
		}
		let Tt = _([]), Et = _(!0), C = _(null), w = _({}), T = {}, E = /* @__PURE__ */ new Set(), D = {}, O = {}, k = /* @__PURE__ */ new Set(), A = _({}), j = !1;
		function Dt(e, t) {
			!!A.value[e] !== t && (A.value = {
				...A.value,
				[e]: t
			});
		}
		function Ot(e) {
			let t = O[e];
			t !== void 0 && (clearTimeout(t), delete O[e]);
		}
		function kt(e) {
			let t = T[e];
			t !== void 0 && (clearInterval(t), delete T[e]);
		}
		function At(e) {
			kt(e), Ot(e), E.delete(e), k.delete(e);
		}
		function jt(e) {
			j || O[e] === void 0 && (O[e] = setTimeout(() => {
				delete O[e], Nt(e);
			}, ot));
		}
		function Mt(e) {
			let t = (D[e] ?? 0) + 1;
			D[e] = t, Dt(e, !0), kt(e), t >= at ? At(e) : jt(e);
		}
		async function Nt(e) {
			if (!j) try {
				let t = await b.scanStatus(e);
				if (j) return;
				w.value = {
					...w.value,
					[e]: t
				}, D[e] = 0, Dt(e, !1), Ot(e), t === null || mt(t.status) ? At(e) : Pt(e);
			} catch {
				if (j) return;
				Mt(e);
			}
		}
		function Pt(e) {
			j || T[e] === void 0 && (T[e] = setInterval(() => {
				Nt(e);
			}, ft.value));
		}
		function Ft() {
			for (let e of Object.keys(T)) kt(e), E.add(e);
			for (let e of Object.keys(O)) Ot(e), k.add(e);
		}
		function It() {
			if (!j) {
				for (let e of E) Pt(e);
				E.clear();
				for (let e of k) jt(e);
				k.clear();
			}
		}
		function Lt() {
			j || (document.hidden ? Ft() : It());
		}
		async function Rt() {
			if (!j) {
				Et.value = !0, C.value = null;
				try {
					let e = await b.list();
					if (j) return;
					Tt.value = e, Kt(e), await Promise.all(e.map(async (e) => {
						try {
							let t = await b.scanStatus(e.id);
							if (j) return;
							w.value = {
								...w.value,
								[e.id]: t
							}, t !== null && !mt(t.status) && Pt(e.id);
						} catch {}
					}));
				} catch (t) {
					if (j) return;
					C.value = e(t, "Failed to load libraries."), x.error(C.value);
				} finally {
					j || (Et.value = !1);
				}
			}
		}
		let M = _(!1), N = _(null), P = _(""), F = _(n[0]), I = _(""), L = _(!1), R = _(!0), z = _(!1), zt = _(!1), Bt = l(() => N.value ? "Edit library" : "Add library"), Vt = l(() => N.value ? String(N.value.type) : F.value), B = _([]), V = _([]), H = _(!1), Ht = _({}), Ut = l(() => N.value ? String(N.value.type) : F.value);
		function Wt(e, t, n) {
			let r = { ...e };
			return n.length ? r[t] = n : delete r[t], Object.keys(r).length ? r : null;
		}
		let Gt = _(!1), U = _([]), W = _({}), G = _(!1);
		function Kt(e) {
			let t = e.find((e) => Array.isArray(e.image_types?.available) && e.image_types.available.length > 0);
			t?.image_types?.available && (U.value = t.image_types.available);
		}
		function qt(e) {
			let t = e?.image_types?.available ?? U.value;
			t.length && (U.value = t);
			let n = e?.image_types?.enabled ?? U.value.filter((e) => e.default).map((e) => e.type), r = {};
			for (let e of U.value) r[e.type] = n.includes(e.type);
			W.value = r, G.value = !1;
		}
		function Jt(e, t) {
			W.value = {
				...W.value,
				[e]: t
			}, G.value = !0;
		}
		let Yt = [
			"imdb",
			"tmdb",
			"tvdb"
		], Xt = l(() => F.value === "music" ? B.value.filter((e) => !Yt.includes(e)) : B.value), Zt = l(() => V.value.filter((e) => Xt.value.includes(e)));
		async function Qt() {
			if (!Gt.value) {
				Gt.value = !0;
				try {
					B.value = await dt.listSources();
				} catch {
					B.value = [];
				}
			}
		}
		function $t(e) {
			let t = e?.options?.metadata_priority, n = t && typeof t == "object" && !Array.isArray(t) ? t : {};
			Ht.value = { ...n };
			let r = e ? String(e.type) : F.value, i = Array.isArray(n[r]) ? n[r].filter((e) => typeof e == "string") : [];
			V.value = i.length ? i : B.value.slice(), H.value = !1;
		}
		function en(e) {
			V.value = e, H.value = !0;
		}
		Se(B, () => {
			M.value && !H.value && V.value.length === 0 && (V.value = B.value.slice());
		});
		function tn(e) {
			return typeof e == "boolean" ? e : typeof e == "number" ? e === 1 : typeof e == "string" && [
				"1",
				"true",
				"yes",
				"on"
			].includes(e.trim().toLowerCase());
		}
		function nn(e) {
			R.value = !e?.auto_collections || tn(e.auto_collections.enabled), z.value = !1;
		}
		function rn(e) {
			R.value = e, z.value = !0;
		}
		function an() {
			return I.value.split("\n").map((e) => e.trim()).filter((e) => e.length > 0);
		}
		function on() {
			N.value = null, P.value = "", F.value = n[0], I.value = "", L.value = !1, $t(null), qt(null), nn(null), M.value = !0;
		}
		function sn(e) {
			N.value = e, P.value = e.name;
			let t = n.find((t) => t === e.type);
			F.value = t ?? n[0], I.value = e.paths?.join("\n") ?? "", L.value = tn(e.options?.series_per_directory), $t(e), qt(e), nn(e), M.value = !0;
		}
		function cn() {
			M.value = !1, N.value = null;
		}
		async function ln() {
			if (!P.value.trim()) {
				x.error("Name is required.");
				return;
			}
			let t = an();
			if (t.length === 0) x.error("Select at least one path.");
			else {
				zt.value = !0;
				try {
					let e = N.value, n = F.value === "series", r = pe.has(F.value);
					if (e) {
						let i = {
							name: P.value,
							paths: t
						};
						n && (i.series_per_directory = L.value), H.value && (i.metadata_priority = Wt(Ht.value, Ut.value, V.value)), G.value && (i.image_types = { ...W.value }), r && z.value && (i.autoCollections = R.value), await b.update(e.id, i), x.success("Library updated.");
					} else {
						let e = {
							name: P.value,
							type: F.value,
							paths: t
						};
						n && (e.series_per_directory = L.value), H.value && (e.metadata_priority = V.value.length ? { [F.value]: V.value } : null), G.value && (e.image_types = { ...W.value }), r && z.value && (e.autoCollections = R.value);
						let i = await b.create(e);
						x.success(i.message || "Library created.");
					}
					cn(), await Rt();
				} catch (t) {
					x.error(e(t, "Failed to save library."));
				} finally {
					zt.value = !1;
				}
			}
		}
		let K = _(null), un = _(!1), dn = l(() => {
			let e = K.value?.item_count;
			return typeof e == "number" && Number.isInteger(e) && e >= 0 ? e : null;
		});
		async function fn() {
			let t = K.value;
			if (t && !un.value) {
				un.value = !0;
				try {
					await b.remove(t.id), x.success("Library deleted."), K.value = null, await Rt();
				} catch (t) {
					x.error(e(t, "Failed to delete library.")), K.value = null;
				} finally {
					un.value = !1;
				}
			}
		}
		function pn(e, t) {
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
		function mn(e, t) {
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
		let q = _(/* @__PURE__ */ new Set());
		function hn(e, t) {
			return `${e.id}:${t}`;
		}
		function J(e, t) {
			return q.value.has(hn(e, t));
		}
		async function Y(t, n) {
			let r = hn(t, n);
			if (!q.value.has(r)) {
				q.value = new Set(q.value).add(r);
				try {
					let e = await pn(t, n);
					if (j) return;
					x.success(e.message || mn(n, e.job_id)), Ot(t.id), D[t.id] = 0, Dt(t.id, !1);
					let r = w.value[t.id];
					w.value = {
						...w.value,
						[t.id]: r ? {
							...r,
							status: "queued"
						} : null
					}, Pt(t.id), Nt(t.id);
				} catch (t) {
					if (j) return;
					x.error(e(t, "Failed to queue operation."));
				} finally {
					let e = new Set(q.value);
					e.delete(r), q.value = e;
				}
			}
		}
		let gn = {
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
				message: "Reset every item in “{name}” to filesystem basics? The items and your watch progress / favorites are kept — run Match metadata afterwards to re-fetch details."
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
				message: "Permanently remove EVERY item in “{name}”, including all watch progress, favorites and ratings? This cannot be undone."
			}
		}, X = _(null), Z = l(() => X.value ? gn[X.value.op] : null), _n = l(() => X.value && Z.value ? Z.value.message.replace("{name}", X.value.lib.name) : "");
		function vn(e, t) {
			X.value = {
				lib: e,
				op: t
			};
		}
		async function yn() {
			let e = X.value;
			e && (X.value = null, await Y(e.lib, e.op));
		}
		function bn(e) {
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
					onClick: () => vn(e, "prune")
				},
				{
					label: "Regenerate media assets",
					disabled: J(e, "regenerate-assets"),
					onClick: () => void Y(e, "regenerate-assets")
				},
				{
					label: "Clear metadata",
					onClick: () => vn(e, "clear-metadata")
				},
				{
					label: "Clear cached artwork",
					onClick: () => vn(e, "clear-artwork")
				},
				{
					label: "Delete all items",
					danger: !0,
					onClick: () => vn(e, "delete-all")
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
		let Q = _(null), $ = _([]), xn = _(!1), Sn = l(() => Q.value ? `Scan history — ${Q.value.name}` : "Scan history"), Cn = l({
			get: () => Q.value !== null,
			set: (e) => {
				e || En();
			}
		}), wn = ie();
		async function Tn(t) {
			Q.value = t, $.value = [], xn.value = !0, await wn.run(() => b.scanHistory(t.id), {
				apply: (e) => {
					$.value = e;
				},
				fail: (t) => {
					x.error(e(t, "Failed to load history."));
				},
				settle: () => {
					xn.value = !1;
				}
			});
		}
		function En() {
			Q.value = null, $.value = [];
		}
		return ve(() => {
			Qt(), Rt(), typeof document < "u" && document.addEventListener("visibilitychange", Lt);
		}), _e(() => {
			j = !0;
			for (let e of Object.keys(T)) clearInterval(T[e]), delete T[e];
			for (let e of Object.keys(O)) clearTimeout(O[e]), delete O[e];
			E.clear(), k.clear(), typeof document < "u" && document.removeEventListener("visibilitychange", Lt);
		}), (e, t) => (g(), f("section", Te, [
			p("header", Ee, [t[10] ||= p("h1", {
				id: "libraries-heading",
				class: "admin-libraries__title"
			}, "Libraries", -1), h(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: on
			}, {
				default: y(() => [...t[9] ||= [m("Add library", -1)]]),
				_: 1
			})]),
			h(ue, {
				links: be(de).libraries.links,
				details: be(de).libraries.details
			}, {
				default: y(() => [...t[11] ||= [
					m(" Each library has a set of operations for keeping it in sync with disk and with online metadata. A live percentage is shown while any of them run. Expand ", -1),
					p("strong", null, "“What do these operations do?”", -1),
					m(" below for when to use each. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			t[38] ||= fe("<details class=\"admin-libraries__help\" open data-v-61584e16><summary class=\"admin-libraries__help-summary\" data-v-61584e16>What do these operations do?</summary><dl class=\"admin-libraries__help-list\" data-v-61584e16><dt data-v-61584e16>Scan</dt><dd data-v-61584e16> Imports new and changed files from disk, keeping every existing item along with its posters, watch progress and favorites. Does <em data-v-61584e16>not</em> contact TMDB/IMDB. Run it after you add, rename or remove media. </dd><dt data-v-61584e16>Match metadata</dt><dd data-v-61584e16> Fetches TMDB/IMDB details and artwork <em data-v-61584e16>only</em> for items that don’t have metadata yet — already-matched items are skipped. Run it after a Scan to fill in the new items. </dd><dt data-v-61584e16>Recheck all metadata</dt><dd data-v-61584e16> Forces a fresh metadata fetch for <em data-v-61584e16>every</em> item: updates existing entries and backfills newly-tracked fields (episode stills, trailers, logos, certifications). Use it after a metadata feature update or to refresh stale data. </dd><dt data-v-61584e16>Rescan</dt><dd data-v-61584e16> Re-scans from disk and prunes only the items whose files are truly gone. <strong data-v-61584e16>Non-destructive</strong> — surviving items keep their watch progress, favorites and metadata, and an unmounted drive won’t wipe the library. Use it to repair a library that has drifted out of sync. </dd><dt data-v-61584e16>Prune removed</dt><dd data-v-61584e16> Removes only the items whose files no longer exist, without a full rescan. </dd><dt data-v-61584e16>Regenerate media assets</dt><dd data-v-61584e16> Re-creates the file-based media assets (chapter thumbnails, trickplay sprite, Roku BIF) for the library’s existing items. <strong data-v-61584e16>Idempotent</strong> — firing it while a regeneration is already queued is a no-op success, not an error. </dd><dt data-v-61584e16>Clear metadata</dt><dd data-v-61584e16> Resets items to filesystem basics (the items and your watch data are kept) so a later Match metadata can re-fetch cleanly. </dd><dt data-v-61584e16>Clear cached artwork</dt><dd data-v-61584e16> Deletes locally cached images to free disk space; they are re-downloaded on the next metadata match. </dd><dt class=\"admin-libraries__help-danger\" data-v-61584e16>Delete all items</dt><dd data-v-61584e16><strong data-v-61584e16>Destructive.</strong> Removes every item in the library <em data-v-61584e16>and</em> its watch progress, favorites and ratings. Only use this for a full reset. </dd></dl></details>", 1),
			Et.value ? (g(), f("div", De, [h(ce, {
				variant: "text",
				lines: 6
			})])) : C.value ? (g(), u(le, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load libraries",
				description: C.value
			}, {
				actions: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Rt
				}, {
					default: y(() => [...t[12] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : Tt.value.length === 0 ? (g(), u(le, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add one to get started."
			}, {
				actions: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: on
				}, {
					default: y(() => [...t[13] ||= [m("Add library", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (g(), f("table", Oe, [t[19] ||= p("thead", null, [p("tr", null, [
				p("th", { scope: "col" }, "Name"),
				p("th", { scope: "col" }, "Type"),
				p("th", { scope: "col" }, "Paths"),
				p("th", { scope: "col" }, "Status"),
				p("th", {
					scope: "col",
					class: "admin-libraries__actions-col"
				}, "Actions")
			])], -1), p("tbody", null, [(g(!0), f(c, null, ye(Tt.value, (e) => (g(), f("tr", { key: e.id }, [
				p("td", null, v(e.name), 1),
				p("td", null, v(e.type), 1),
				p("td", null, v(e.paths?.length ?? 0) + " paths", 1),
				p("td", null, [p("span", {
					class: he(["admin-libraries__status", { "admin-libraries__status--stale": A.value[e.id] === !0 }]),
					"data-stale": A.value[e.id] === !0 ? "true" : "false",
					"data-testid": `status-${e.id}`
				}, [
					h(a, { tone: gt(w.value[e.id]) }, {
						default: y(() => [m(v(ht(w.value[e.id])), 1)]),
						_: 2
					}, 1032, ["tone"]),
					w.value[e.id]?.status === "failed" && w.value[e.id]?.error ? (g(), f("span", Ae, v(w.value[e.id]?.error), 1)) : xt(w.value[e.id]) ? (g(), f("span", {
						key: 1,
						class: "admin-libraries__progress",
						"data-testid": `progress-${e.id}`
					}, [
						p("span", {
							class: "admin-libraries__progress-bar",
							role: "progressbar",
							"aria-valuenow": St(w.value[e.id]),
							"aria-valuemin": "0",
							"aria-valuemax": "100",
							"aria-label": `Scan progress for ${e.name}`
						}, [p("span", {
							class: "admin-libraries__progress-fill",
							style: ge({ width: St(w.value[e.id]) + "%" })
						}, null, 4)], 8, Me),
						p("span", Ne, v(St(w.value[e.id])) + "% · " + v(Ct(w.value[e.id])), 1),
						wt(w.value[e.id]) ? (g(), f("span", Pe, v(wt(w.value[e.id])), 1)) : d("", !0)
					], 8, je)) : d("", !0),
					S(w.value[e.id]) ? (g(), f("span", {
						key: 2,
						class: "admin-libraries__failed",
						"data-testid": `failed-${e.id}`,
						role: "status"
					}, [h(a, { tone: "warning" }, {
						default: y(() => [m(v(S(w.value[e.id])), 1)]),
						_: 2
					}, 1024)], 8, Fe)) : d("", !0)
				], 10, ke)]),
				p("td", null, [p("div", Ie, [
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => sn(e)
					}, {
						default: y(() => [...t[14] ||= [m(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Scan ${e.name}`,
						disabled: J(e, "scan"),
						onClick: (t) => Y(e, "scan")
					}, {
						default: y(() => [...t[15] ||= [m(" Scan ", -1)]]),
						_: 1
					}, 8, [
						"aria-label",
						"disabled",
						"onClick"
					]),
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Match metadata for ${e.name}`,
						disabled: J(e, "metadata"),
						onClick: (t) => Y(e, "metadata")
					}, {
						default: y(() => [...t[16] ||= [m(" Match metadata ", -1)]]),
						_: 1
					}, 8, [
						"aria-label",
						"disabled",
						"onClick"
					]),
					h(ae, { items: bn(e) }, {
						default: y(() => [h(o, {
							variant: "ghost",
							size: "sm",
							"right-icon": "chevron-down",
							"aria-label": `More actions for ${e.name}`
						}, {
							default: y(() => [...t[17] ||= [m(" More ", -1)]]),
							_: 1
						}, 8, ["aria-label"])]),
						_: 2
					}, 1032, ["items"]),
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `History for ${e.name}`,
						onClick: (t) => Tn(e)
					}, {
						default: y(() => [...t[18] ||= [m(" History ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])),
			h(s, {
				modelValue: M.value,
				"onUpdate:modelValue": t[3] ||= (e) => M.value = e,
				title: Bt.value,
				onClose: cn
			}, {
				footer: y(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: cn
				}, {
					default: y(() => [...t[29] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: "solid",
					size: "sm",
					loading: zt.value,
					onClick: ln
				}, {
					default: y(() => [m(v(N.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [p("form", {
					class: "admin-libraries__form",
					onSubmit: we(ln, ["prevent"])
				}, [
					p("label", Le, [t[20] ||= p("span", { class: "admin-libraries__label" }, "Name", -1), Ce(p("input", {
						"onUpdate:modelValue": t[0] ||= (e) => P.value = e,
						type: "text",
						class: "admin-libraries__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[xe, P.value]])]),
					p("div", Re, [
						t[21] ||= p("span", { class: "admin-libraries__label" }, "Type", -1),
						N.value ? (g(), f("input", {
							key: 0,
							class: "admin-libraries__input",
							value: Vt.value,
							readonly: "",
							"aria-readonly": "true",
							"aria-label": "Type"
						}, null, 8, ze)) : (g(), u(oe, {
							key: 1,
							"model-value": F.value,
							options: pt.value,
							label: "Type",
							"onUpdate:modelValue": bt
						}, null, 8, ["model-value", "options"])),
						N.value ? (g(), f("span", Be, "Type cannot be changed.")) : d("", !0)
					]),
					p("label", Ve, [t[22] ||= p("span", { class: "admin-libraries__label" }, "Paths (one per line)", -1), Ce(p("textarea", {
						"onUpdate:modelValue": t[1] ||= (e) => I.value = e,
						class: "admin-libraries__textarea",
						rows: "4",
						autocomplete: "off",
						placeholder: "/media/movies"
					}, null, 512), [[xe, I.value]])]),
					F.value === "series" ? (g(), f("div", He, [h(se, {
						modelValue: L.value,
						"onUpdate:modelValue": t[2] ||= (e) => L.value = e,
						label: "Each series is in its own folder"
					}, null, 8, ["modelValue"]), t[23] ||= p("span", { class: "admin-libraries__hint-text" }, " Use each top-level folder name as the series title to improve metadata matching. ", -1)])) : d("", !0),
					be(pe).has(F.value) ? (g(), f("div", Ue, [h(se, {
						"model-value": R.value,
						label: "Automatically generate collections from TMDB box sets",
						"onUpdate:modelValue": rn
					}, null, 8, ["model-value"]), t[24] ||= p("span", { class: "admin-libraries__hint-text" }, " When on, items that match a TMDB box set (e.g. a trilogy) are grouped into a collection during scanning. Turn it off to skip collection generation for this library. ", -1)])) : d("", !0),
					p("div", We, [
						t[25] ||= p("span", { class: "admin-libraries__label" }, "Metadata source priority", -1),
						t[26] ||= p("p", { class: "admin-libraries__hint-text" }, " The order metadata sources are tried for this library. The first source with a value for a field wins. Leave as the default to use the server-wide order, or reorder / remove sources to override it just for this library. ", -1),
						h(te, {
							"model-value": Zt.value,
							available: Xt.value,
							label: `${F.value} sources`,
							"onUpdate:modelValue": en
						}, null, 8, [
							"model-value",
							"available",
							"label"
						])
					]),
					U.value.length ? (g(), f("div", Ge, [
						t[27] ||= p("span", { class: "admin-libraries__label" }, "Artwork types", -1),
						t[28] ||= p("p", { class: "admin-libraries__hint-text" }, " Which artwork types this library downloads and stores during scan and metadata matching. Unchecked types are skipped. Leave as-is to use the defaults. ", -1),
						p("ul", Ke, [(g(!0), f(c, null, ye(U.value, (e) => (g(), f("li", {
							key: e.type,
							class: "admin-libraries__imagetype"
						}, [p("label", qe, [p("input", {
							type: "checkbox",
							class: "admin-libraries__checkbox-input",
							checked: W.value[e.type] ?? !1,
							"aria-label": e.label,
							onChange: (t) => Jt(e.type, t.target.checked)
						}, null, 40, Je), p("span", Ye, [p("span", Xe, v(e.label), 1), e.providers.length ? (g(), f("span", Ze, v(e.providers.join(", ")), 1)) : d("", !0)])])]))), 128))])
					])) : d("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			h(s, {
				"model-value": K.value !== null,
				title: "Delete library",
				size: "sm",
				"onUpdate:modelValue": t[5] ||= (e) => K.value = null
			}, {
				footer: y(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: t[4] ||= (e) => K.value = null
				}, {
					default: y(() => [...t[33] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: "danger",
					size: "sm",
					loading: un.value,
					onClick: fn
				}, {
					default: y(() => [...t[34] ||= [m("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [p("p", null, [
					t[30] ||= m(" Delete library ", -1),
					p("strong", null, v(K.value?.name), 1),
					t[31] ||= m(),
					dn.value === null ? (g(), f(c, { key: 1 }, [m("and every item it contains")], 64)) : (g(), f(c, { key: 0 }, [m("and all " + v(dn.value?.toLocaleString()) + " of its items", 1)], 64)),
					t[32] ||= m(" — including all watch progress, favorites and ratings? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			h(s, {
				"model-value": X.value !== null,
				title: Z.value?.title ?? "",
				size: "sm",
				"onUpdate:modelValue": t[7] ||= (e) => X.value = null
			}, {
				footer: y(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: t[6] ||= (e) => X.value = null
				}, {
					default: y(() => [...t[35] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: Z.value?.danger ? "danger" : "solid",
					size: "sm",
					onClick: yn
				}, {
					default: y(() => [m(v(Z.value?.confirmLabel ?? "Confirm"), 1)]),
					_: 1
				}, 8, ["variant"])]),
				default: y(() => [p("p", null, v(_n.value), 1)]),
				_: 1
			}, 8, ["model-value", "title"]),
			h(s, {
				modelValue: Cn.value,
				"onUpdate:modelValue": t[8] ||= (e) => Cn.value = e,
				title: Sn.value,
				size: "lg"
			}, {
				footer: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					onClick: En
				}, {
					default: y(() => [...t[37] ||= [m("Close", -1)]]),
					_: 1
				})]),
				default: y(() => [xn.value ? (g(), f("div", Qe, [h(ce, {
					variant: "text",
					lines: 4
				})])) : $.value.length === 0 ? (g(), u(le, {
					key: 1,
					icon: "list",
					title: "No scans yet"
				})) : (g(), f("table", $e, [t[36] ||= p("thead", null, [p("tr", null, [
					p("th", { scope: "col" }, "Type"),
					p("th", { scope: "col" }, "Status"),
					p("th", { scope: "col" }, "Failed"),
					p("th", { scope: "col" }, "Queued"),
					p("th", { scope: "col" }, "Completed"),
					p("th", { scope: "col" }, "Error")
				])], -1), p("tbody", null, [(g(!0), f(c, null, ye($.value, (e) => (g(), f("tr", { key: e.id }, [
					p("td", { "data-testid": `history-type-${e.id}` }, v(yt(e.type)), 9, et),
					p("td", null, [h(a, { tone: gt(e) }, {
						default: y(() => [m(v(ht(e)), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					p("td", { "data-testid": `history-failed-${e.id}` }, [S(e) ? (g(), u(a, {
						key: 0,
						tone: "warning"
					}, {
						default: y(() => [m(v(S(e)), 1)]),
						_: 2
					}, 1024)) : (g(), f(c, { key: 1 }, [m("—")], 64))], 8, tt),
					p("td", nt, v(e.queued_at ?? ""), 1),
					p("td", rt, v(e.completed_at ?? ""), 1),
					p("td", null, v(e.error ?? ""), 1)
				]))), 128))])]))]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-61584e16"]]);
export { st as default };

//# sourceMappingURL=LibrariesPage-CwbdU6cw.js.map