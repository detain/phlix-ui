import { E as e, t } from "./client-B9-TpTBU.js";
import { n, t as r } from "./libraries-CPXMd111.js";
import { c as i, f as ee } from "./messages-Ca6dwCDv.js";
import { n as te, t as ne } from "./metadata-sources-DcI2OTZq.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { t as a } from "./Badge-DFbUExY4.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { t as ie } from "./Menu-C_53PXS1.js";
import { t as s } from "./Modal-DLTjSKBY.js";
import { t as ae } from "./Select-CP6rhuYs.js";
import { t as oe } from "./Switch-BfBVqF_w.js";
import { t as se } from "./Skeleton-D_aTkTGr.js";
import { t as ce } from "./EmptyState-Cz57Fqfn.js";
import { t as le } from "./PageHint-7S_d7nxC.js";
import { t as ue } from "./helpLinks-3xhEuW25.js";
import { Fragment as c, computed as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createStaticVNode as de, createTextVNode as m, createVNode as h, defineComponent as fe, inject as pe, normalizeClass as me, normalizeStyle as he, onBeforeUnmount as ge, onMounted as _e, openBlock as g, ref as _, renderList as ve, toDisplayString as v, unref as ye, vModelText as be, watch as xe, withCtx as y, withDirectives as Se, withModifiers as Ce } from "vue";
// src/pages/admin/LibrariesPage.vue?vue&type=script&setup=true&lang.ts
var we = {
	class: "admin-libraries",
	"aria-labelledby": "libraries-heading"
}, Te = { class: "admin-libraries__head" }, Ee = {
	key: 0,
	class: "admin-libraries__skel"
}, De = {
	key: 3,
	class: "admin-libraries__table",
	"aria-label": "Libraries"
}, Oe = ["data-stale", "data-testid"], ke = {
	key: 0,
	class: "admin-libraries__error"
}, Ae = ["data-testid"], je = ["aria-valuenow", "aria-label"], Me = { class: "admin-libraries__progress-meta" }, Ne = {
	key: 0,
	class: "admin-libraries__progress-file"
}, Pe = ["data-testid"], Fe = { class: "admin-libraries__actions" }, Ie = { class: "admin-libraries__field" }, Le = { class: "admin-libraries__field" }, Re = ["value"], ze = {
	key: 2,
	class: "admin-libraries__hint-text"
}, Be = { class: "admin-libraries__field" }, Ve = {
	key: 0,
	class: "admin-libraries__field"
}, He = {
	key: 1,
	class: "admin-libraries__field"
}, Ue = { class: "admin-libraries__field" }, We = {
	key: 2,
	class: "admin-libraries__field"
}, Ge = {
	class: "admin-libraries__imagetypes",
	role: "group",
	"aria-label": "Artwork types"
}, Ke = { class: "admin-libraries__checkbox" }, qe = [
	"checked",
	"aria-label",
	"onChange"
], Je = { class: "admin-libraries__checkbox-text" }, Ye = { class: "admin-libraries__checkbox-label" }, Xe = {
	key: 0,
	class: "admin-libraries__checkbox-providers"
}, Ze = {
	key: 0,
	class: "admin-libraries__skel"
}, Qe = {
	key: 2,
	class: "admin-libraries__table",
	"aria-label": "Scan history"
}, $e = ["data-testid"], et = ["data-testid"], tt = { class: "admin-libraries__date" }, nt = { class: "admin-libraries__date" }, rt = 2e3, it = 3, at = 1e4, ot = /*#__PURE__*/ ee(/* @__PURE__ */ fe({
	__name: "LibrariesPage",
	props: {
		client: {},
		pollIntervalMs: {}
	},
	setup(ee) {
		let fe = /* @__PURE__ */ new Set([
			"movie",
			"series",
			"video",
			"photo",
			"book",
			"audiobook"
		]), ot = ee, st = pe("apiBase", ""), ct = l(() => typeof st == "string" ? st : st?.value ?? ""), lt = ot.client ?? new t({ baseUrl: ct.value }), b = new r(lt), ut = new ne(lt), x = re(), dt = l(() => ot.pollIntervalMs ?? rt), ft = l(() => n.map((e) => ({
			value: e,
			label: e
		})));
		function pt(e) {
			return e === "completed" || e === "failed";
		}
		function mt(e) {
			if (!e) return "Idle";
			switch (e.status) {
				case "queued": return "Queued";
				case "running": return "Running";
				case "completed": return "Completed";
				case "failed": return "Failed";
				default: return e.status;
			}
		}
		function ht(e) {
			if (!e) return "neutral";
			switch (e.status) {
				case "queued":
				case "running": return "info";
				case "completed": return "success";
				case "failed": return "error";
				default: return "neutral";
			}
		}
		let gt = {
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
		function _t(e) {
			return Object.hasOwn(gt, e);
		}
		function vt(e) {
			return _t(e) ? gt[e] : e;
		}
		function yt(e) {
			let t = String(e), r = n.find((e) => e === t);
			r && (F.value = r);
		}
		function S(e) {
			let t = e?.items_failed ?? 0;
			return !Number.isFinite(t) || t <= 0 ? "" : `${i(t, "file", "files")} could not be indexed`;
		}
		function bt(e) {
			return !!e && e.status === "running" && (e.items_found ?? 0) > 0;
		}
		function xt(e) {
			if (!bt(e) || !e) return 0;
			let t = e.items_updated / e.items_found * 100;
			return Math.max(0, Math.min(100, Math.round(t)));
		}
		function St(e) {
			return e ? `${e.items_updated} / ${e.items_found}` : "";
		}
		function Ct(e) {
			let t = e?.current_path;
			if (!t) return "";
			let n = t.split("/");
			return n[n.length - 1] || t;
		}
		let wt = _([]), Tt = _(!0), C = _(null), w = _({}), T = {}, E = /* @__PURE__ */ new Set(), D = {}, O = {}, k = /* @__PURE__ */ new Set(), A = _({}), j = !1;
		function Et(e, t) {
			!!A.value[e] !== t && (A.value = {
				...A.value,
				[e]: t
			});
		}
		function Dt(e) {
			let t = O[e];
			t !== void 0 && (clearTimeout(t), delete O[e]);
		}
		function Ot(e) {
			let t = T[e];
			t !== void 0 && (clearInterval(t), delete T[e]);
		}
		function kt(e) {
			Ot(e), Dt(e), E.delete(e), k.delete(e);
		}
		function At(e) {
			j || O[e] === void 0 && (O[e] = setTimeout(() => {
				delete O[e], Mt(e);
			}, at));
		}
		function jt(e) {
			let t = (D[e] ?? 0) + 1;
			D[e] = t, Et(e, !0), Ot(e), t >= it ? kt(e) : At(e);
		}
		async function Mt(e) {
			if (!j) try {
				let t = await b.scanStatus(e);
				if (j) return;
				w.value = {
					...w.value,
					[e]: t
				}, D[e] = 0, Et(e, !1), Dt(e), t === null || pt(t.status) ? kt(e) : Nt(e);
			} catch {
				if (j) return;
				jt(e);
			}
		}
		function Nt(e) {
			j || T[e] === void 0 && (T[e] = setInterval(() => {
				Mt(e);
			}, dt.value));
		}
		function Pt() {
			for (let e of Object.keys(T)) Ot(e), E.add(e);
			for (let e of Object.keys(O)) Dt(e), k.add(e);
		}
		function Ft() {
			if (!j) {
				for (let e of E) Nt(e);
				E.clear();
				for (let e of k) At(e);
				k.clear();
			}
		}
		function It() {
			j || (document.hidden ? Pt() : Ft());
		}
		async function Lt() {
			if (!j) {
				Tt.value = !0, C.value = null;
				try {
					let e = await b.list();
					if (j) return;
					wt.value = e, Gt(e), await Promise.all(e.map(async (e) => {
						try {
							let t = await b.scanStatus(e.id);
							if (j) return;
							w.value = {
								...w.value,
								[e.id]: t
							}, t !== null && !pt(t.status) && Nt(e.id);
						} catch {}
					}));
				} catch (t) {
					if (j) return;
					C.value = e(t, "Failed to load libraries."), x.error(C.value);
				} finally {
					j || (Tt.value = !1);
				}
			}
		}
		let M = _(!1), N = _(null), P = _(""), F = _(n[0]), I = _(""), L = _(!1), R = _(!0), z = _(!1), Rt = _(!1), zt = l(() => N.value ? "Edit library" : "Add library"), Bt = l(() => N.value ? String(N.value.type) : F.value), B = _([]), V = _([]), H = _(!1), Vt = _({}), Ht = l(() => N.value ? String(N.value.type) : F.value);
		function Ut(e, t, n) {
			let r = { ...e };
			return n.length ? r[t] = n : delete r[t], Object.keys(r).length ? r : null;
		}
		let Wt = _(!1), U = _([]), W = _({}), G = _(!1);
		function Gt(e) {
			let t = e.find((e) => Array.isArray(e.image_types?.available) && e.image_types.available.length > 0);
			t?.image_types?.available && (U.value = t.image_types.available);
		}
		function Kt(e) {
			let t = e?.image_types?.available ?? U.value;
			t.length && (U.value = t);
			let n = e?.image_types?.enabled ?? U.value.filter((e) => e.default).map((e) => e.type), r = {};
			for (let e of U.value) r[e.type] = n.includes(e.type);
			W.value = r, G.value = !1;
		}
		function qt(e, t) {
			W.value = {
				...W.value,
				[e]: t
			}, G.value = !0;
		}
		let Jt = [
			"imdb",
			"tmdb",
			"tvdb"
		], Yt = l(() => F.value === "music" ? B.value.filter((e) => !Jt.includes(e)) : B.value), Xt = l(() => V.value.filter((e) => Yt.value.includes(e)));
		async function Zt() {
			if (!Wt.value) {
				Wt.value = !0;
				try {
					B.value = await ut.listSources();
				} catch {
					B.value = [];
				}
			}
		}
		function Qt(e) {
			let t = e?.options?.metadata_priority, n = t && typeof t == "object" && !Array.isArray(t) ? t : {};
			Vt.value = { ...n };
			let r = e ? String(e.type) : F.value, i = Array.isArray(n[r]) ? n[r].filter((e) => typeof e == "string") : [];
			V.value = i.length ? i : B.value.slice(), H.value = !1;
		}
		function $t(e) {
			V.value = e, H.value = !0;
		}
		xe(B, () => {
			M.value && !H.value && V.value.length === 0 && (V.value = B.value.slice());
		});
		function en(e) {
			return typeof e == "boolean" ? e : typeof e == "number" ? e === 1 : typeof e == "string" && [
				"1",
				"true",
				"yes",
				"on"
			].includes(e.trim().toLowerCase());
		}
		function tn(e) {
			R.value = !e?.auto_collections || en(e.auto_collections.enabled), z.value = !1;
		}
		function nn(e) {
			R.value = e, z.value = !0;
		}
		function rn() {
			return I.value.split("\n").map((e) => e.trim()).filter((e) => e.length > 0);
		}
		function an() {
			N.value = null, P.value = "", F.value = n[0], I.value = "", L.value = !1, Qt(null), Kt(null), tn(null), M.value = !0;
		}
		function on(e) {
			N.value = e, P.value = e.name;
			let t = n.find((t) => t === e.type);
			F.value = t ?? n[0], I.value = e.paths?.join("\n") ?? "", L.value = en(e.options?.series_per_directory), Qt(e), Kt(e), tn(e), M.value = !0;
		}
		function sn() {
			M.value = !1, N.value = null;
		}
		async function cn() {
			if (!P.value.trim()) {
				x.error("Name is required.");
				return;
			}
			let t = rn();
			if (t.length === 0) x.error("Select at least one path.");
			else {
				Rt.value = !0;
				try {
					let e = N.value, n = F.value === "series", r = fe.has(F.value);
					if (e) {
						let i = {
							name: P.value,
							paths: t
						};
						n && (i.series_per_directory = L.value), H.value && (i.metadata_priority = Ut(Vt.value, Ht.value, V.value)), G.value && (i.image_types = { ...W.value }), r && z.value && (i.autoCollections = R.value), await b.update(e.id, i), x.success("Library updated.");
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
					sn(), await Lt();
				} catch (t) {
					x.error(e(t, "Failed to save library."));
				} finally {
					Rt.value = !1;
				}
			}
		}
		let K = _(null), ln = _(!1), un = l(() => {
			let e = K.value?.item_count;
			return typeof e == "number" && Number.isInteger(e) && e >= 0 ? e : null;
		});
		async function dn() {
			let t = K.value;
			if (t && !ln.value) {
				ln.value = !0;
				try {
					await b.remove(t.id), x.success("Library deleted."), K.value = null, await Lt();
				} catch (t) {
					x.error(e(t, "Failed to delete library.")), K.value = null;
				} finally {
					ln.value = !1;
				}
			}
		}
		function fn(e, t) {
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
		function pn(e, t) {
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
		function mn(e, t) {
			return `${e.id}:${t}`;
		}
		function J(e, t) {
			return q.value.has(mn(e, t));
		}
		async function Y(t, n) {
			let r = mn(t, n);
			if (!q.value.has(r)) {
				q.value = new Set(q.value).add(r);
				try {
					let e = await fn(t, n);
					if (j) return;
					x.success(e.message || pn(n, e.job_id)), Dt(t.id), D[t.id] = 0, Et(t.id, !1);
					let r = w.value[t.id];
					w.value = {
						...w.value,
						[t.id]: r ? {
							...r,
							status: "queued"
						} : null
					}, Nt(t.id), Mt(t.id);
				} catch (t) {
					if (j) return;
					x.error(e(t, "Failed to queue operation."));
				} finally {
					let e = new Set(q.value);
					e.delete(r), q.value = e;
				}
			}
		}
		let hn = {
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
		}, X = _(null), Z = l(() => X.value ? hn[X.value.op] : null), gn = l(() => X.value && Z.value ? Z.value.message.replace("{name}", X.value.lib.name) : "");
		function _n(e, t) {
			X.value = {
				lib: e,
				op: t
			};
		}
		async function vn() {
			let e = X.value;
			e && (X.value = null, await Y(e.lib, e.op));
		}
		function yn(e) {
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
					onClick: () => _n(e, "prune")
				},
				{
					label: "Regenerate media assets",
					disabled: J(e, "regenerate-assets"),
					onClick: () => void Y(e, "regenerate-assets")
				},
				{
					label: "Clear metadata",
					onClick: () => _n(e, "clear-metadata")
				},
				{
					label: "Clear cached artwork",
					onClick: () => _n(e, "clear-artwork")
				},
				{
					label: "Delete all items",
					danger: !0,
					onClick: () => _n(e, "delete-all")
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
		let Q = _(null), $ = _([]), bn = _(!1), xn = l(() => Q.value ? `Scan history — ${Q.value.name}` : "Scan history"), Sn = l({
			get: () => Q.value !== null,
			set: (e) => {
				e || wn();
			}
		});
		async function Cn(t) {
			Q.value = t, $.value = [], bn.value = !0;
			try {
				$.value = await b.scanHistory(t.id);
			} catch (t) {
				x.error(e(t, "Failed to load history."));
			} finally {
				bn.value = !1;
			}
		}
		function wn() {
			Q.value = null, $.value = [];
		}
		return _e(() => {
			Zt(), Lt(), typeof document < "u" && document.addEventListener("visibilitychange", It);
		}), ge(() => {
			j = !0;
			for (let e of Object.keys(T)) clearInterval(T[e]), delete T[e];
			for (let e of Object.keys(O)) clearTimeout(O[e]), delete O[e];
			E.clear(), k.clear(), typeof document < "u" && document.removeEventListener("visibilitychange", It);
		}), (e, t) => (g(), f("section", we, [
			p("header", Te, [t[10] ||= p("h1", {
				id: "libraries-heading",
				class: "admin-libraries__title"
			}, "Libraries", -1), h(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: an
			}, {
				default: y(() => [...t[9] ||= [m("Add library", -1)]]),
				_: 1
			})]),
			h(le, {
				links: ye(ue).libraries.links,
				details: ye(ue).libraries.details
			}, {
				default: y(() => [...t[11] ||= [
					m(" Each library has a set of operations for keeping it in sync with disk and with online metadata. A live percentage is shown while any of them run. Expand ", -1),
					p("strong", null, "“What do these operations do?”", -1),
					m(" below for when to use each. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			t[38] ||= de("<details class=\"admin-libraries__help\" open data-v-bb4ab012><summary class=\"admin-libraries__help-summary\" data-v-bb4ab012>What do these operations do?</summary><dl class=\"admin-libraries__help-list\" data-v-bb4ab012><dt data-v-bb4ab012>Scan</dt><dd data-v-bb4ab012> Imports new and changed files from disk, keeping every existing item along with its posters, watch progress and favorites. Does <em data-v-bb4ab012>not</em> contact TMDB/IMDB. Run it after you add, rename or remove media. </dd><dt data-v-bb4ab012>Match metadata</dt><dd data-v-bb4ab012> Fetches TMDB/IMDB details and artwork <em data-v-bb4ab012>only</em> for items that don’t have metadata yet — already-matched items are skipped. Run it after a Scan to fill in the new items. </dd><dt data-v-bb4ab012>Recheck all metadata</dt><dd data-v-bb4ab012> Forces a fresh metadata fetch for <em data-v-bb4ab012>every</em> item: updates existing entries and backfills newly-tracked fields (episode stills, trailers, logos, certifications). Use it after a metadata feature update or to refresh stale data. </dd><dt data-v-bb4ab012>Rescan</dt><dd data-v-bb4ab012> Re-scans from disk and prunes only the items whose files are truly gone. <strong data-v-bb4ab012>Non-destructive</strong> — surviving items keep their watch progress, favorites and metadata, and an unmounted drive won’t wipe the library. Use it to repair a library that has drifted out of sync. </dd><dt data-v-bb4ab012>Prune removed</dt><dd data-v-bb4ab012> Removes only the items whose files no longer exist, without a full rescan. </dd><dt data-v-bb4ab012>Regenerate media assets</dt><dd data-v-bb4ab012> Re-creates the file-based media assets (chapter thumbnails, trickplay sprite, Roku BIF) for the library’s existing items. <strong data-v-bb4ab012>Idempotent</strong> — firing it while a regeneration is already queued is a no-op success, not an error. </dd><dt data-v-bb4ab012>Clear metadata</dt><dd data-v-bb4ab012> Resets items to filesystem basics (the items and your watch data are kept) so a later Match metadata can re-fetch cleanly. </dd><dt data-v-bb4ab012>Clear cached artwork</dt><dd data-v-bb4ab012> Deletes locally cached images to free disk space; they are re-downloaded on the next metadata match. </dd><dt class=\"admin-libraries__help-danger\" data-v-bb4ab012>Delete all items</dt><dd data-v-bb4ab012><strong data-v-bb4ab012>Destructive.</strong> Removes every item in the library <em data-v-bb4ab012>and</em> its watch progress, favorites and ratings. Only use this for a full reset. </dd></dl></details>", 1),
			Tt.value ? (g(), f("div", Ee, [h(se, {
				variant: "text",
				lines: 6
			})])) : C.value ? (g(), u(ce, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load libraries",
				description: C.value
			}, {
				actions: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Lt
				}, {
					default: y(() => [...t[12] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : wt.value.length === 0 ? (g(), u(ce, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add one to get started."
			}, {
				actions: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: an
				}, {
					default: y(() => [...t[13] ||= [m("Add library", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (g(), f("table", De, [t[19] ||= p("thead", null, [p("tr", null, [
				p("th", { scope: "col" }, "Name"),
				p("th", { scope: "col" }, "Type"),
				p("th", { scope: "col" }, "Paths"),
				p("th", { scope: "col" }, "Status"),
				p("th", {
					scope: "col",
					class: "admin-libraries__actions-col"
				}, "Actions")
			])], -1), p("tbody", null, [(g(!0), f(c, null, ve(wt.value, (e) => (g(), f("tr", { key: e.id }, [
				p("td", null, v(e.name), 1),
				p("td", null, v(e.type), 1),
				p("td", null, v(e.paths?.length ?? 0) + " paths", 1),
				p("td", null, [p("span", {
					class: me(["admin-libraries__status", { "admin-libraries__status--stale": A.value[e.id] === !0 }]),
					"data-stale": A.value[e.id] === !0 ? "true" : "false",
					"data-testid": `status-${e.id}`
				}, [
					h(a, { tone: ht(w.value[e.id]) }, {
						default: y(() => [m(v(mt(w.value[e.id])), 1)]),
						_: 2
					}, 1032, ["tone"]),
					w.value[e.id]?.status === "failed" && w.value[e.id]?.error ? (g(), f("span", ke, v(w.value[e.id]?.error), 1)) : bt(w.value[e.id]) ? (g(), f("span", {
						key: 1,
						class: "admin-libraries__progress",
						"data-testid": `progress-${e.id}`
					}, [
						p("span", {
							class: "admin-libraries__progress-bar",
							role: "progressbar",
							"aria-valuenow": xt(w.value[e.id]),
							"aria-valuemin": "0",
							"aria-valuemax": "100",
							"aria-label": `Scan progress for ${e.name}`
						}, [p("span", {
							class: "admin-libraries__progress-fill",
							style: he({ width: xt(w.value[e.id]) + "%" })
						}, null, 4)], 8, je),
						p("span", Me, v(xt(w.value[e.id])) + "% · " + v(St(w.value[e.id])), 1),
						Ct(w.value[e.id]) ? (g(), f("span", Ne, v(Ct(w.value[e.id])), 1)) : d("", !0)
					], 8, Ae)) : d("", !0),
					S(w.value[e.id]) ? (g(), f("span", {
						key: 2,
						class: "admin-libraries__failed",
						"data-testid": `failed-${e.id}`,
						role: "status"
					}, [h(a, { tone: "warning" }, {
						default: y(() => [m(v(S(w.value[e.id])), 1)]),
						_: 2
					}, 1024)], 8, Pe)) : d("", !0)
				], 10, Oe)]),
				p("td", null, [p("div", Fe, [
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => on(e)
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
					h(ie, { items: yn(e) }, {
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
						onClick: (t) => Cn(e)
					}, {
						default: y(() => [...t[18] ||= [m(" History ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])),
			h(s, {
				modelValue: M.value,
				"onUpdate:modelValue": t[3] ||= (e) => M.value = e,
				title: zt.value,
				onClose: sn
			}, {
				footer: y(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: sn
				}, {
					default: y(() => [...t[29] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: "solid",
					size: "sm",
					loading: Rt.value,
					onClick: cn
				}, {
					default: y(() => [m(v(N.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [p("form", {
					class: "admin-libraries__form",
					onSubmit: Ce(cn, ["prevent"])
				}, [
					p("label", Ie, [t[20] ||= p("span", { class: "admin-libraries__label" }, "Name", -1), Se(p("input", {
						"onUpdate:modelValue": t[0] ||= (e) => P.value = e,
						type: "text",
						class: "admin-libraries__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[be, P.value]])]),
					p("div", Le, [
						t[21] ||= p("span", { class: "admin-libraries__label" }, "Type", -1),
						N.value ? (g(), f("input", {
							key: 0,
							class: "admin-libraries__input",
							value: Bt.value,
							readonly: "",
							"aria-readonly": "true",
							"aria-label": "Type"
						}, null, 8, Re)) : (g(), u(ae, {
							key: 1,
							"model-value": F.value,
							options: ft.value,
							label: "Type",
							"onUpdate:modelValue": yt
						}, null, 8, ["model-value", "options"])),
						N.value ? (g(), f("span", ze, "Type cannot be changed.")) : d("", !0)
					]),
					p("label", Be, [t[22] ||= p("span", { class: "admin-libraries__label" }, "Paths (one per line)", -1), Se(p("textarea", {
						"onUpdate:modelValue": t[1] ||= (e) => I.value = e,
						class: "admin-libraries__textarea",
						rows: "4",
						autocomplete: "off",
						placeholder: "/media/movies"
					}, null, 512), [[be, I.value]])]),
					F.value === "series" ? (g(), f("div", Ve, [h(oe, {
						modelValue: L.value,
						"onUpdate:modelValue": t[2] ||= (e) => L.value = e,
						label: "Each series is in its own folder"
					}, null, 8, ["modelValue"]), t[23] ||= p("span", { class: "admin-libraries__hint-text" }, " Use each top-level folder name as the series title to improve metadata matching. ", -1)])) : d("", !0),
					ye(fe).has(F.value) ? (g(), f("div", He, [h(oe, {
						"model-value": R.value,
						label: "Automatically generate collections from TMDB box sets",
						"onUpdate:modelValue": nn
					}, null, 8, ["model-value"]), t[24] ||= p("span", { class: "admin-libraries__hint-text" }, " When on, items that match a TMDB box set (e.g. a trilogy) are grouped into a collection during scanning. Turn it off to skip collection generation for this library. ", -1)])) : d("", !0),
					p("div", Ue, [
						t[25] ||= p("span", { class: "admin-libraries__label" }, "Metadata source priority", -1),
						t[26] ||= p("p", { class: "admin-libraries__hint-text" }, " The order metadata sources are tried for this library. The first source with a value for a field wins. Leave as the default to use the server-wide order, or reorder / remove sources to override it just for this library. ", -1),
						h(te, {
							"model-value": Xt.value,
							available: Yt.value,
							label: `${F.value} sources`,
							"onUpdate:modelValue": $t
						}, null, 8, [
							"model-value",
							"available",
							"label"
						])
					]),
					U.value.length ? (g(), f("div", We, [
						t[27] ||= p("span", { class: "admin-libraries__label" }, "Artwork types", -1),
						t[28] ||= p("p", { class: "admin-libraries__hint-text" }, " Which artwork types this library downloads and stores during scan and metadata matching. Unchecked types are skipped. Leave as-is to use the defaults. ", -1),
						p("ul", Ge, [(g(!0), f(c, null, ve(U.value, (e) => (g(), f("li", {
							key: e.type,
							class: "admin-libraries__imagetype"
						}, [p("label", Ke, [p("input", {
							type: "checkbox",
							class: "admin-libraries__checkbox-input",
							checked: W.value[e.type] ?? !1,
							"aria-label": e.label,
							onChange: (t) => qt(e.type, t.target.checked)
						}, null, 40, qe), p("span", Je, [p("span", Ye, v(e.label), 1), e.providers.length ? (g(), f("span", Xe, v(e.providers.join(", ")), 1)) : d("", !0)])])]))), 128))])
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
					loading: ln.value,
					onClick: dn
				}, {
					default: y(() => [...t[34] ||= [m("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [p("p", null, [
					t[30] ||= m(" Delete library ", -1),
					p("strong", null, v(K.value?.name), 1),
					t[31] ||= m(),
					un.value === null ? (g(), f(c, { key: 1 }, [m("and every item it contains")], 64)) : (g(), f(c, { key: 0 }, [m("and all " + v(un.value?.toLocaleString()) + " of its items", 1)], 64)),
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
					onClick: vn
				}, {
					default: y(() => [m(v(Z.value?.confirmLabel ?? "Confirm"), 1)]),
					_: 1
				}, 8, ["variant"])]),
				default: y(() => [p("p", null, v(gn.value), 1)]),
				_: 1
			}, 8, ["model-value", "title"]),
			h(s, {
				modelValue: Sn.value,
				"onUpdate:modelValue": t[8] ||= (e) => Sn.value = e,
				title: xn.value,
				size: "lg"
			}, {
				footer: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					onClick: wn
				}, {
					default: y(() => [...t[37] ||= [m("Close", -1)]]),
					_: 1
				})]),
				default: y(() => [bn.value ? (g(), f("div", Ze, [h(se, {
					variant: "text",
					lines: 4
				})])) : $.value.length === 0 ? (g(), u(ce, {
					key: 1,
					icon: "list",
					title: "No scans yet"
				})) : (g(), f("table", Qe, [t[36] ||= p("thead", null, [p("tr", null, [
					p("th", { scope: "col" }, "Type"),
					p("th", { scope: "col" }, "Status"),
					p("th", { scope: "col" }, "Failed"),
					p("th", { scope: "col" }, "Queued"),
					p("th", { scope: "col" }, "Completed"),
					p("th", { scope: "col" }, "Error")
				])], -1), p("tbody", null, [(g(!0), f(c, null, ve($.value, (e) => (g(), f("tr", { key: e.id }, [
					p("td", { "data-testid": `history-type-${e.id}` }, v(vt(e.type)), 9, $e),
					p("td", null, [h(a, { tone: ht(e) }, {
						default: y(() => [m(v(mt(e)), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					p("td", { "data-testid": `history-failed-${e.id}` }, [S(e) ? (g(), u(a, {
						key: 0,
						tone: "warning"
					}, {
						default: y(() => [m(v(S(e)), 1)]),
						_: 2
					}, 1024)) : (g(), f(c, { key: 1 }, [m("—")], 64))], 8, et),
					p("td", tt, v(e.queued_at ?? ""), 1),
					p("td", nt, v(e.completed_at ?? ""), 1),
					p("td", null, v(e.error ?? ""), 1)
				]))), 128))])]))]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-bb4ab012"]]);
export { ot as default };

//# sourceMappingURL=LibrariesPage-DfEKmg_9.js.map