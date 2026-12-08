import { t as e } from "./client-CK5-Gw7N.js";
import { n as t, t as n } from "./libraries-CGkf2JS9.js";
import { c as r, f as i } from "./messages-CJrHtZON.js";
import { n as ee, t as te } from "./metadata-sources-BRvug5e_.js";
import { t as ne } from "./useToastStore-C4gUSEOn.js";
import { r as a } from "./wireErrors-DheLYjp4.js";
import { t as re } from "./useSequencedFetch-0ec7MUMi.js";
import { t as ie } from "./Badge-WI8cqfTf.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { t as ae } from "./Menu-DfS-8-jS.js";
import { t as s } from "./Modal-92dBsKaJ.js";
import { t as oe } from "./Select-CHGtoOdq.js";
import { t as se } from "./Switch-Fjrzr4Hv.js";
import { t as ce } from "./Skeleton-hadcC6aV.js";
import { t as le } from "./EmptyState-BkTKUlNZ.js";
import { t as ue } from "./PageHint-DW6JDPyw.js";
import { t as de } from "./helpLinks-BiOTyPos.js";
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
}, et = ["data-testid"], tt = ["data-testid"], nt = { class: "admin-libraries__date" }, rt = { class: "admin-libraries__date" }, it = 2e3, at = "Couldn’t load libraries", ot = 3, st = 1e4, ct = /*#__PURE__*/ i(/* @__PURE__ */ pe({
	__name: "LibrariesPage",
	props: {
		client: {},
		pollIntervalMs: {}
	},
	setup(i) {
		let pe = /* @__PURE__ */ new Set([
			"movie",
			"series",
			"video",
			"photo",
			"book",
			"audiobook"
		]), ct = i, lt = me("apiBase", ""), b = me("phlixConfig", null), ut = l(() => typeof lt == "string" ? lt : lt?.value ?? ""), dt = ct.client ?? new e({ baseUrl: ut.value }), x = new n(dt), ft = new te(dt), S = ne(), pt = l(() => ct.pollIntervalMs ?? it), mt = l(() => t.map((e) => ({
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
		function St(e) {
			let t = e?.items_failed ?? 0;
			return !Number.isFinite(t) || t <= 0 ? "" : `${r(t, "file", "files")} could not be indexed`;
		}
		function Ct(e) {
			return !!e && e.status === "running" && (e.items_found ?? 0) > 0;
		}
		function wt(e) {
			if (!Ct(e) || !e) return 0;
			let t = e.items_updated / e.items_found * 100;
			return Math.max(0, Math.min(100, Math.round(t)));
		}
		function Tt(e) {
			return e ? `${e.items_updated} / ${e.items_found}` : "";
		}
		function Et(e) {
			let t = e?.current_path;
			if (!t) return "";
			let n = t.split("/");
			return n[n.length - 1] || t;
		}
		let Dt = _([]), Ot = _(!0), C = _(null), w = _({}), T = {}, E = /* @__PURE__ */ new Set(), D = {}, O = {}, k = /* @__PURE__ */ new Set(), A = _({}), j = !1;
		function kt(e, t) {
			!!A.value[e] !== t && (A.value = {
				...A.value,
				[e]: t
			});
		}
		function M(e) {
			let t = O[e];
			t !== void 0 && (clearTimeout(t), delete O[e]);
		}
		function At(e) {
			let t = T[e];
			t !== void 0 && (clearInterval(t), delete T[e]);
		}
		function jt(e) {
			At(e), M(e), E.delete(e), k.delete(e);
		}
		function Mt(e) {
			j || O[e] === void 0 && (O[e] = setTimeout(() => {
				delete O[e], Pt(e);
			}, st));
		}
		function Nt(e) {
			let t = (D[e] ?? 0) + 1;
			D[e] = t, kt(e, !0), At(e), t >= ot ? jt(e) : Mt(e);
		}
		async function Pt(e) {
			if (!j) try {
				let t = await x.scanStatus(e);
				if (j) return;
				w.value = {
					...w.value,
					[e]: t
				}, D[e] = 0, kt(e, !1), M(e), t === null || ht(t.status) ? jt(e) : N(e);
			} catch {
				if (j) return;
				Nt(e);
			}
		}
		function N(e) {
			j || T[e] === void 0 && (T[e] = setInterval(() => {
				Pt(e);
			}, pt.value));
		}
		function Ft() {
			for (let e of Object.keys(T)) At(e), E.add(e);
			for (let e of Object.keys(O)) M(e), k.add(e);
		}
		function It() {
			if (!j) {
				for (let e of E) N(e);
				E.clear();
				for (let e of k) Mt(e);
				k.clear();
			}
		}
		function Lt() {
			j || (document.hidden ? Ft() : It());
		}
		async function Rt() {
			if (!j) {
				Ot.value = !0, C.value = null;
				try {
					let e = await x.list();
					if (j) return;
					Dt.value = e, Jt(e), await Promise.all(e.map(async (e) => {
						try {
							let t = await x.scanStatus(e.id);
							if (j) return;
							w.value = {
								...w.value,
								[e.id]: t
							}, t !== null && !ht(t.status) && N(e.id);
						} catch {}
					}));
				} catch (e) {
					if (j) return;
					C.value = a(e, at, b?.locale), S.error(C.value);
				} finally {
					j || (Ot.value = !1);
				}
			}
		}
		let P = _(!1), F = _(null), I = _(""), L = _(t[0]), R = _(""), z = _(!1), B = _(!0), zt = _(!1), Bt = _(!1), Vt = l(() => F.value ? "Edit library" : "Add library"), Ht = l(() => F.value ? String(F.value.type) : L.value), V = _([]), H = _([]), U = _(!1), Ut = _({}), Wt = l(() => F.value ? String(F.value.type) : L.value);
		function Gt(e, t, n) {
			let r = { ...e };
			return n.length ? r[t] = n : delete r[t], Object.keys(r).length ? r : null;
		}
		let Kt = _(!1), W = _([]), G = _({}), qt = _(!1);
		function Jt(e) {
			let t = e.find((e) => Array.isArray(e.image_types?.available) && e.image_types.available.length > 0);
			t?.image_types?.available && (W.value = t.image_types.available);
		}
		function Yt(e) {
			let t = e?.image_types?.available ?? W.value;
			t.length && (W.value = t);
			let n = e?.image_types?.enabled ?? W.value.filter((e) => e.default).map((e) => e.type), r = {};
			for (let e of W.value) r[e.type] = n.includes(e.type);
			G.value = r, qt.value = !1;
		}
		function Xt(e, t) {
			G.value = {
				...G.value,
				[e]: t
			}, qt.value = !0;
		}
		let Zt = [
			"imdb",
			"tmdb",
			"tvdb"
		], Qt = l(() => L.value === "music" ? V.value.filter((e) => !Zt.includes(e)) : V.value), $t = l(() => H.value.filter((e) => Qt.value.includes(e)));
		async function en() {
			if (!Kt.value) {
				Kt.value = !0;
				try {
					V.value = await ft.listSources();
				} catch {
					V.value = [];
				}
			}
		}
		function tn(e) {
			let t = e?.options?.metadata_priority, n = t && typeof t == "object" && !Array.isArray(t) ? t : {};
			Ut.value = { ...n };
			let r = e ? String(e.type) : L.value, i = Array.isArray(n[r]) ? n[r].filter((e) => typeof e == "string") : [];
			H.value = i.length ? i : V.value.slice(), U.value = !1;
		}
		function nn(e) {
			H.value = e, U.value = !0;
		}
		Se(V, () => {
			P.value && !U.value && H.value.length === 0 && (H.value = V.value.slice());
		});
		function rn(e) {
			return typeof e == "boolean" ? e : typeof e == "number" ? e === 1 : typeof e == "string" && [
				"1",
				"true",
				"yes",
				"on"
			].includes(e.trim().toLowerCase());
		}
		function an(e) {
			B.value = !e?.auto_collections || rn(e.auto_collections.enabled), zt.value = !1;
		}
		function on(e) {
			B.value = e, zt.value = !0;
		}
		function sn() {
			return R.value.split("\n").map((e) => e.trim()).filter((e) => e.length > 0);
		}
		function cn() {
			F.value = null, I.value = "", L.value = t[0], R.value = "", z.value = !1, tn(null), Yt(null), an(null), P.value = !0;
		}
		function ln(e) {
			F.value = e, I.value = e.name;
			let n = t.find((t) => t === e.type);
			L.value = n ?? t[0], R.value = e.paths?.join("\n") ?? "", z.value = rn(e.options?.series_per_directory), tn(e), Yt(e), an(e), P.value = !0;
		}
		function un() {
			P.value = !1, F.value = null;
		}
		async function dn() {
			if (!I.value.trim()) {
				S.error("Name is required.");
				return;
			}
			let e = sn();
			if (e.length === 0) S.error("Select at least one path.");
			else {
				Bt.value = !0;
				try {
					let t = F.value, n = L.value === "series", r = pe.has(L.value);
					if (t) {
						let i = {
							name: I.value,
							paths: e
						};
						n && (i.series_per_directory = z.value), U.value && (i.metadata_priority = Gt(Ut.value, Wt.value, H.value)), qt.value && (i.image_types = { ...G.value }), r && zt.value && (i.autoCollections = B.value), await x.update(t.id, i), S.success("Library updated.");
					} else {
						let t = {
							name: I.value,
							type: L.value,
							paths: e
						};
						n && (t.series_per_directory = z.value), U.value && (t.metadata_priority = H.value.length ? { [L.value]: H.value } : null), qt.value && (t.image_types = { ...G.value }), r && zt.value && (t.autoCollections = B.value);
						let i = await x.create(t);
						S.success(i.message || "Library created.");
					}
					un(), await Rt();
				} catch (e) {
					S.error(a(e, "Couldn’t save library.", b?.locale));
				} finally {
					Bt.value = !1;
				}
			}
		}
		let K = _(null), fn = _(!1), pn = l(() => {
			let e = K.value?.item_count;
			return typeof e == "number" && Number.isInteger(e) && e >= 0 ? e : null;
		});
		async function mn() {
			let e = K.value;
			if (e && !fn.value) {
				fn.value = !0;
				try {
					await x.remove(e.id), S.success("Library deleted."), K.value = null, await Rt();
				} catch (e) {
					S.error(a(e, "Couldn’t delete library.", b?.locale)), K.value = null;
				} finally {
					fn.value = !1;
				}
			}
		}
		function hn(e, t) {
			switch (t) {
				case "scan": return x.scan(e.id);
				case "rescan": return x.rescan(e.id);
				case "metadata": return x.matchMetadata(e.id);
				case "refresh-metadata": return x.refreshMetadata(e.id);
				case "prune": return x.prune(e.id);
				case "clear-metadata": return x.clearMetadata(e.id);
				case "clear-artwork": return x.clearArtwork(e.id);
				case "delete-all": return x.deleteAll(e.id);
				case "regenerate-assets": return x.regenerateAssets(e.id);
			}
		}
		function gn(e, t) {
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
		function _n(e, t) {
			return `${e.id}:${t}`;
		}
		function J(e, t) {
			return q.value.has(_n(e, t));
		}
		async function Y(e, t) {
			let n = _n(e, t);
			if (!q.value.has(n)) {
				q.value = new Set(q.value).add(n);
				try {
					let n = await hn(e, t);
					if (j) return;
					S.success(n.message || gn(t, n.job_id)), M(e.id), D[e.id] = 0, kt(e.id, !1);
					let r = w.value[e.id];
					w.value = {
						...w.value,
						[e.id]: r ? {
							...r,
							status: "queued"
						} : null
					}, N(e.id), Pt(e.id);
				} catch (e) {
					if (j) return;
					S.error(a(e, "Couldn’t queue operation.", b?.locale));
				} finally {
					let e = new Set(q.value);
					e.delete(n), q.value = e;
				}
			}
		}
		let vn = {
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
		}, X = _(null), Z = l(() => X.value ? vn[X.value.op] : null), yn = l(() => X.value && Z.value ? Z.value.message.replace("{name}", X.value.lib.name) : "");
		function bn(e, t) {
			X.value = {
				lib: e,
				op: t
			};
		}
		async function xn() {
			let e = X.value;
			e && (X.value = null, await Y(e.lib, e.op));
		}
		function Sn(e) {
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
					onClick: () => bn(e, "prune")
				},
				{
					label: "Regenerate media assets",
					disabled: J(e, "regenerate-assets"),
					onClick: () => void Y(e, "regenerate-assets")
				},
				{
					label: "Clear metadata",
					onClick: () => bn(e, "clear-metadata")
				},
				{
					label: "Clear cached artwork",
					onClick: () => bn(e, "clear-artwork")
				},
				{
					label: "Delete all items",
					danger: !0,
					onClick: () => bn(e, "delete-all")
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
		let Q = _(null), $ = _([]), Cn = _(!1), wn = l(() => Q.value ? `Scan history — ${Q.value.name}` : "Scan history"), Tn = l({
			get: () => Q.value !== null,
			set: (e) => {
				e || On();
			}
		}), En = re();
		async function Dn(e) {
			Q.value = e, $.value = [], Cn.value = !0, await En.run(() => x.scanHistory(e.id), {
				apply: (e) => {
					$.value = e;
				},
				fail: (e) => {
					S.error(a(e, "Couldn’t load history.", b?.locale));
				},
				settle: () => {
					Cn.value = !1;
				}
			});
		}
		function On() {
			Q.value = null, $.value = [];
		}
		return ve(() => {
			en(), Rt(), typeof document < "u" && document.addEventListener("visibilitychange", Lt);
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
				onClick: cn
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
			t[38] ||= fe("<details class=\"admin-libraries__help\" open data-v-c7c1f220><summary class=\"admin-libraries__help-summary\" data-v-c7c1f220>What do these operations do?</summary><dl class=\"admin-libraries__help-list\" data-v-c7c1f220><dt data-v-c7c1f220>Scan</dt><dd data-v-c7c1f220> Imports new and changed files from disk, keeping every existing item along with its posters, watch progress and list entries. Does <em data-v-c7c1f220>not</em> contact TMDB/IMDB. Run it after you add, rename or remove media. </dd><dt data-v-c7c1f220>Match metadata</dt><dd data-v-c7c1f220> Fetches TMDB/IMDB details and artwork <em data-v-c7c1f220>only</em> for items that don’t have metadata yet — already-matched items are skipped. Run it after a Scan to fill in the new items. </dd><dt data-v-c7c1f220>Recheck all metadata</dt><dd data-v-c7c1f220> Forces a fresh metadata fetch for <em data-v-c7c1f220>every</em> item: updates existing entries and backfills newly-tracked fields (episode stills, trailers, logos, certifications). Use it after a metadata feature update or to refresh stale data. </dd><dt data-v-c7c1f220>Rescan</dt><dd data-v-c7c1f220> Re-scans from disk and prunes only the items whose files are truly gone. <strong data-v-c7c1f220>Non-destructive</strong> — surviving items keep their watch progress, list entries and metadata, and an unmounted drive won’t wipe the library. Use it to repair a library that has drifted out of sync. </dd><dt data-v-c7c1f220>Prune removed</dt><dd data-v-c7c1f220> Removes only the items whose files no longer exist, without a full rescan. </dd><dt data-v-c7c1f220>Regenerate media assets</dt><dd data-v-c7c1f220> Re-creates the file-based media assets (chapter thumbnails, trickplay sprite, Roku BIF) for the library’s existing items. <strong data-v-c7c1f220>Idempotent</strong> — firing it while a regeneration is already queued is a no-op success, not an error. </dd><dt data-v-c7c1f220>Clear metadata</dt><dd data-v-c7c1f220> Resets items to filesystem basics (the items and your watch data are kept) so a later Match metadata can re-fetch cleanly. </dd><dt data-v-c7c1f220>Clear cached artwork</dt><dd data-v-c7c1f220> Deletes locally cached images to free disk space; they are re-downloaded on the next metadata match. </dd><dt class=\"admin-libraries__help-danger\" data-v-c7c1f220>Delete all items</dt><dd data-v-c7c1f220><strong data-v-c7c1f220>Destructive.</strong> Removes every item in the library <em data-v-c7c1f220>and</em> its watch progress, list entries and ratings. Only use this for a full reset. </dd></dl></details>", 1),
			Ot.value ? (g(), f("div", De, [h(ce, {
				variant: "text",
				lines: 6
			})])) : C.value ? (g(), u(le, {
				key: 1,
				icon: "alert",
				title: at,
				description: C.value && C.value !== at ? C.value : void 0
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
			}, 8, ["description"])) : Dt.value.length === 0 ? (g(), u(le, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add one to get started."
			}, {
				actions: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: cn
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
			])], -1), p("tbody", null, [(g(!0), f(c, null, ye(Dt.value, (e) => (g(), f("tr", { key: e.id }, [
				p("td", null, v(e.name), 1),
				p("td", null, v(e.type), 1),
				p("td", null, v(e.paths?.length ?? 0) + " paths", 1),
				p("td", null, [p("span", {
					class: he(["admin-libraries__status", { "admin-libraries__status--stale": A.value[e.id] === !0 }]),
					"data-stale": A.value[e.id] === !0 ? "true" : "false",
					"data-testid": `status-${e.id}`
				}, [
					h(ie, { tone: _t(w.value[e.id]) }, {
						default: y(() => [m(v(gt(w.value[e.id])), 1)]),
						_: 2
					}, 1032, ["tone"]),
					w.value[e.id]?.status === "failed" && w.value[e.id]?.error ? (g(), f("span", Ae, v(w.value[e.id]?.error), 1)) : Ct(w.value[e.id]) ? (g(), f("span", {
						key: 1,
						class: "admin-libraries__progress",
						"data-testid": `progress-${e.id}`
					}, [
						p("span", {
							class: "admin-libraries__progress-bar",
							role: "progressbar",
							"aria-valuenow": wt(w.value[e.id]),
							"aria-valuemin": "0",
							"aria-valuemax": "100",
							"aria-label": `Scan progress for ${e.name}`
						}, [p("span", {
							class: "admin-libraries__progress-fill",
							style: ge({ width: wt(w.value[e.id]) + "%" })
						}, null, 4)], 8, Me),
						p("span", Ne, v(wt(w.value[e.id])) + "% · " + v(Tt(w.value[e.id])), 1),
						Et(w.value[e.id]) ? (g(), f("span", Pe, v(Et(w.value[e.id])), 1)) : d("", !0)
					], 8, je)) : d("", !0),
					St(w.value[e.id]) ? (g(), f("span", {
						key: 2,
						class: "admin-libraries__failed",
						"data-testid": `failed-${e.id}`,
						role: "status"
					}, [h(ie, { tone: "warning" }, {
						default: y(() => [m(v(St(w.value[e.id])), 1)]),
						_: 2
					}, 1024)], 8, Fe)) : d("", !0)
				], 10, ke)]),
				p("td", null, [p("div", Ie, [
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => ln(e)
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
					h(ae, { items: Sn(e) }, {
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
						onClick: (t) => Dn(e)
					}, {
						default: y(() => [...t[18] ||= [m(" History ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])),
			h(s, {
				modelValue: P.value,
				"onUpdate:modelValue": t[3] ||= (e) => P.value = e,
				title: Vt.value,
				onClose: un
			}, {
				footer: y(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: un
				}, {
					default: y(() => [...t[29] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: "solid",
					size: "sm",
					loading: Bt.value,
					onClick: dn
				}, {
					default: y(() => [m(v(F.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [p("form", {
					class: "admin-libraries__form",
					onSubmit: we(dn, ["prevent"])
				}, [
					p("label", Le, [t[20] ||= p("span", { class: "admin-libraries__label" }, "Name", -1), Ce(p("input", {
						"onUpdate:modelValue": t[0] ||= (e) => I.value = e,
						type: "text",
						class: "admin-libraries__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[xe, I.value]])]),
					p("div", Re, [
						t[21] ||= p("span", { class: "admin-libraries__label" }, "Type", -1),
						F.value ? (g(), f("input", {
							key: 0,
							class: "admin-libraries__input",
							value: Ht.value,
							readonly: "",
							"aria-readonly": "true",
							"aria-label": "Type"
						}, null, 8, ze)) : (g(), u(oe, {
							key: 1,
							"model-value": L.value,
							options: mt.value,
							label: "Type",
							"onUpdate:modelValue": xt
						}, null, 8, ["model-value", "options"])),
						F.value ? (g(), f("span", Be, "Type cannot be changed.")) : d("", !0)
					]),
					p("label", Ve, [t[22] ||= p("span", { class: "admin-libraries__label" }, "Paths (one per line)", -1), Ce(p("textarea", {
						"onUpdate:modelValue": t[1] ||= (e) => R.value = e,
						class: "admin-libraries__textarea",
						rows: "4",
						autocomplete: "off",
						placeholder: "/media/movies"
					}, null, 512), [[xe, R.value]])]),
					L.value === "series" ? (g(), f("div", He, [h(se, {
						modelValue: z.value,
						"onUpdate:modelValue": t[2] ||= (e) => z.value = e,
						label: "Each series is in its own folder"
					}, null, 8, ["modelValue"]), t[23] ||= p("span", { class: "admin-libraries__hint-text" }, " Use each top-level folder name as the series title to improve metadata matching. ", -1)])) : d("", !0),
					be(pe).has(L.value) ? (g(), f("div", Ue, [h(se, {
						"model-value": B.value,
						label: "Automatically generate collections from TMDB box sets",
						"onUpdate:modelValue": on
					}, null, 8, ["model-value"]), t[24] ||= p("span", { class: "admin-libraries__hint-text" }, " When on, items that match a TMDB box set (e.g. a trilogy) are grouped into a collection during scanning. Turn it off to skip collection generation for this library. ", -1)])) : d("", !0),
					p("div", We, [
						t[25] ||= p("span", { class: "admin-libraries__label" }, "Metadata source priority", -1),
						t[26] ||= p("p", { class: "admin-libraries__hint-text" }, " The order metadata sources are tried for this library. The first source with a value for a field wins. Leave as the default to use the server-wide order, or reorder / remove sources to override it just for this library. ", -1),
						h(ee, {
							"model-value": $t.value,
							available: Qt.value,
							label: `${L.value} sources`,
							"onUpdate:modelValue": nn
						}, null, 8, [
							"model-value",
							"available",
							"label"
						])
					]),
					W.value.length ? (g(), f("div", Ge, [
						t[27] ||= p("span", { class: "admin-libraries__label" }, "Artwork types", -1),
						t[28] ||= p("p", { class: "admin-libraries__hint-text" }, " Which artwork types this library downloads and stores during scan and metadata matching. Unchecked types are skipped. Leave as-is to use the defaults. ", -1),
						p("ul", Ke, [(g(!0), f(c, null, ye(W.value, (e) => (g(), f("li", {
							key: e.type,
							class: "admin-libraries__imagetype"
						}, [p("label", qe, [p("input", {
							type: "checkbox",
							class: "admin-libraries__checkbox-input",
							checked: G.value[e.type] ?? !1,
							"aria-label": e.label,
							onChange: (t) => Xt(e.type, t.target.checked)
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
					loading: fn.value,
					onClick: mn
				}, {
					default: y(() => [...t[34] ||= [m("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [p("p", null, [
					t[30] ||= m(" Delete library ", -1),
					p("strong", null, v(K.value?.name), 1),
					t[31] ||= m(),
					pn.value === null ? (g(), f(c, { key: 1 }, [m("and every item it contains")], 64)) : (g(), f(c, { key: 0 }, [m("and all " + v(pn.value?.toLocaleString()) + " of its items", 1)], 64)),
					t[32] ||= m(" — including all watch progress, list entries and ratings? This cannot be undone. ", -1)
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
					onClick: xn
				}, {
					default: y(() => [m(v(Z.value?.confirmLabel ?? "Confirm"), 1)]),
					_: 1
				}, 8, ["variant"])]),
				default: y(() => [p("p", null, v(yn.value), 1)]),
				_: 1
			}, 8, ["model-value", "title"]),
			h(s, {
				modelValue: Tn.value,
				"onUpdate:modelValue": t[8] ||= (e) => Tn.value = e,
				title: wn.value,
				size: "lg"
			}, {
				footer: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					onClick: On
				}, {
					default: y(() => [...t[37] ||= [m("Close", -1)]]),
					_: 1
				})]),
				default: y(() => [Cn.value ? (g(), f("div", Qe, [h(ce, {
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
					p("td", { "data-testid": `history-type-${e.id}` }, v(bt(e.type)), 9, et),
					p("td", null, [h(ie, { tone: _t(e) }, {
						default: y(() => [m(v(gt(e)), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					p("td", { "data-testid": `history-failed-${e.id}` }, [St(e) ? (g(), u(ie, {
						key: 0,
						tone: "warning"
					}, {
						default: y(() => [m(v(St(e)), 1)]),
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
}), [["__scopeId", "data-v-c7c1f220"]]);
export { ct as default };

//# sourceMappingURL=LibrariesPage-BOSjqZNb.js.map