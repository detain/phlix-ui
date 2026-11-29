import { E as e, t } from "./client-CYiLOVY3.js";
import { n, t as r } from "./libraries-p47_0NP1.js";
import { l as i } from "./useMessages-DSxCHSss.js";
import { n as ee, t as te } from "./metadata-sources-op6TP9g8.js";
import { t as ne } from "./useToastStore-C4gUSEOn.js";
import { t as a } from "./Badge-D7vacFbh.js";
import { t as o } from "./Button-BQPTR6UK.js";
import { t as re } from "./Menu-DehfZJMD.js";
import { t as s } from "./Modal-BDkeoVCD.js";
import { t as ie } from "./Select-Ck5se4UF.js";
import { t as ae } from "./Switch-mq-yUiPK.js";
import { t as oe } from "./Skeleton-DDhrDRE7.js";
import { t as se } from "./EmptyState-DjfWh3kt.js";
import { t as ce } from "./PageHint-BNCNYCEq.js";
import { t as le } from "./helpLinks-3xhEuW25.js";
import { n as ue } from "./Icon-55iG1rR7.js";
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
}, $e = ["data-testid"], et = ["data-testid"], tt = { class: "admin-libraries__date" }, nt = { class: "admin-libraries__date" }, rt = 2e3, it = 3, at = 1e4, ot = /*#__PURE__*/ ue(/* @__PURE__ */ fe({
	__name: "LibrariesPage",
	props: {
		client: {},
		pollIntervalMs: {}
	},
	setup(ue) {
		let fe = /* @__PURE__ */ new Set([
			"movie",
			"series",
			"video",
			"photo",
			"book",
			"audiobook"
		]), ot = ue, st = pe("apiBase", ""), ct = l(() => typeof st == "string" ? st : st?.value ?? ""), lt = ot.client ?? new t({ baseUrl: ct.value }), b = new r(lt), ut = new te(lt), x = ne(), dt = l(() => ot.pollIntervalMs ?? rt), ft = l(() => n.map((e) => ({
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
			return gt[e] ?? e;
		}
		function vt(e) {
			let t = e?.items_failed ?? 0;
			return !Number.isFinite(t) || t <= 0 ? "" : `${i(t, "file", "files")} could not be indexed`;
		}
		function yt(e) {
			return !!e && e.status === "running" && (e.items_found ?? 0) > 0;
		}
		function bt(e) {
			if (!yt(e) || !e) return 0;
			let t = e.items_updated / e.items_found * 100;
			return Math.max(0, Math.min(100, Math.round(t)));
		}
		function xt(e) {
			return e ? `${e.items_updated} / ${e.items_found}` : "";
		}
		function St(e) {
			let t = e?.current_path;
			if (!t) return "";
			let n = t.split("/");
			return n[n.length - 1] || t;
		}
		let Ct = _([]), wt = _(!0), S = _(null), C = _({}), w = {}, T = /* @__PURE__ */ new Set(), E = {}, D = {}, O = /* @__PURE__ */ new Set(), k = _({}), A = !1;
		function Tt(e, t) {
			!!k.value[e] !== t && (k.value = {
				...k.value,
				[e]: t
			});
		}
		function j(e) {
			let t = D[e];
			t !== void 0 && (clearTimeout(t), delete D[e]);
		}
		function Et(e) {
			let t = w[e];
			t !== void 0 && (clearInterval(t), delete w[e]);
		}
		function Dt(e) {
			Et(e), j(e), T.delete(e), O.delete(e);
		}
		function Ot(e) {
			A || D[e] === void 0 && (D[e] = setTimeout(() => {
				delete D[e], At(e);
			}, at));
		}
		function kt(e) {
			let t = (E[e] ?? 0) + 1;
			E[e] = t, Tt(e, !0), Et(e), t >= it ? Dt(e) : Ot(e);
		}
		async function At(e) {
			if (!A) try {
				let t = await b.scanStatus(e);
				if (A) return;
				C.value = {
					...C.value,
					[e]: t
				}, E[e] = 0, Tt(e, !1), j(e), t === null || pt(t.status) ? Dt(e) : M(e);
			} catch {
				if (A) return;
				kt(e);
			}
		}
		function M(e) {
			A || w[e] === void 0 && (w[e] = setInterval(() => {
				At(e);
			}, dt.value));
		}
		function jt() {
			for (let e of Object.keys(w)) Et(e), T.add(e);
			for (let e of Object.keys(D)) j(e), O.add(e);
		}
		function Mt() {
			if (!A) {
				for (let e of T) M(e);
				T.clear();
				for (let e of O) Ot(e);
				O.clear();
			}
		}
		function Nt() {
			A || (document.hidden ? jt() : Mt());
		}
		async function N() {
			if (!A) {
				wt.value = !0, S.value = null;
				try {
					let e = await b.list();
					if (A) return;
					Ct.value = e, Vt(e), await Promise.all(e.map(async (e) => {
						try {
							let t = await b.scanStatus(e.id);
							if (A) return;
							C.value = {
								...C.value,
								[e.id]: t
							}, t !== null && !pt(t.status) && M(e.id);
						} catch {}
					}));
				} catch (t) {
					if (A) return;
					S.value = e(t, "Failed to load libraries."), x.error(S.value);
				} finally {
					A || (wt.value = !1);
				}
			}
		}
		let P = _(!1), F = _(null), I = _(""), L = _(n[0]), R = _(""), z = _(!1), B = _(!0), V = _(!1), Pt = _(!1), Ft = l(() => F.value ? "Edit library" : "Add library"), It = l(() => F.value ? String(F.value.type) : L.value), H = _([]), U = _([]), W = _(!1), Lt = _({}), Rt = l(() => F.value ? String(F.value.type) : L.value);
		function zt(e, t, n) {
			let r = { ...e };
			return n.length ? r[t] = n : delete r[t], Object.keys(r).length ? r : null;
		}
		let Bt = _(!1), G = _([]), K = _({}), q = _(!1);
		function Vt(e) {
			let t = e.find((e) => Array.isArray(e.image_types?.available) && e.image_types.available.length > 0);
			t?.image_types?.available && (G.value = t.image_types.available);
		}
		function Ht(e) {
			let t = e?.image_types?.available ?? G.value;
			t.length && (G.value = t);
			let n = e?.image_types?.enabled ?? G.value.filter((e) => e.default).map((e) => e.type), r = {};
			for (let e of G.value) r[e.type] = n.includes(e.type);
			K.value = r, q.value = !1;
		}
		function Ut(e, t) {
			K.value = {
				...K.value,
				[e]: t
			}, q.value = !0;
		}
		let Wt = [
			"imdb",
			"tmdb",
			"tvdb"
		], Gt = l(() => L.value === "music" ? H.value.filter((e) => !Wt.includes(e)) : H.value), Kt = l(() => U.value.filter((e) => Gt.value.includes(e)));
		async function qt() {
			if (!Bt.value) {
				Bt.value = !0;
				try {
					H.value = await ut.listSources();
				} catch {
					H.value = [];
				}
			}
		}
		function Jt(e) {
			let t = e?.options?.metadata_priority, n = t && typeof t == "object" && !Array.isArray(t) ? t : {};
			Lt.value = { ...n };
			let r = e ? String(e.type) : L.value, i = Array.isArray(n[r]) ? n[r].filter((e) => typeof e == "string") : [];
			U.value = i.length ? i : H.value.slice(), W.value = !1;
		}
		function Yt(e) {
			U.value = e, W.value = !0;
		}
		xe(H, () => {
			P.value && !W.value && U.value.length === 0 && (U.value = H.value.slice());
		});
		function Xt(e) {
			return typeof e == "boolean" ? e : typeof e == "number" ? e === 1 : typeof e == "string" && [
				"1",
				"true",
				"yes",
				"on"
			].includes(e.trim().toLowerCase());
		}
		function Zt(e) {
			B.value = !e?.auto_collections || Xt(e.auto_collections.enabled), V.value = !1;
		}
		function Qt(e) {
			B.value = e, V.value = !0;
		}
		function $t() {
			return R.value.split("\n").map((e) => e.trim()).filter((e) => e.length > 0);
		}
		function en() {
			F.value = null, I.value = "", L.value = n[0], R.value = "", z.value = !1, Jt(null), Ht(null), Zt(null), P.value = !0;
		}
		function tn(e) {
			F.value = e, I.value = e.name;
			let t = n.find((t) => t === e.type);
			L.value = t ?? n[0], R.value = e.paths?.join("\n") ?? "", z.value = Xt(e.options?.series_per_directory), Jt(e), Ht(e), Zt(e), P.value = !0;
		}
		function nn() {
			P.value = !1, F.value = null;
		}
		async function rn() {
			if (!I.value.trim()) {
				x.error("Name is required.");
				return;
			}
			let t = $t();
			if (t.length === 0) x.error("Select at least one path.");
			else {
				Pt.value = !0;
				try {
					let e = F.value, n = L.value === "series", r = fe.has(L.value);
					if (e) {
						let i = {
							name: I.value,
							paths: t
						};
						n && (i.series_per_directory = z.value), W.value && (i.metadata_priority = zt(Lt.value, Rt.value, U.value)), q.value && (i.image_types = { ...K.value }), r && V.value && (i.autoCollections = B.value), await b.update(e.id, i), x.success("Library updated.");
					} else {
						let e = {
							name: I.value,
							type: L.value,
							paths: t
						};
						n && (e.series_per_directory = z.value), W.value && (e.metadata_priority = U.value.length ? { [L.value]: U.value } : null), q.value && (e.image_types = { ...K.value }), r && V.value && (e.autoCollections = B.value);
						let i = await b.create(e);
						x.success(i.message || "Library created.");
					}
					nn(), await N();
				} catch (t) {
					x.error(e(t, "Failed to save library."));
				} finally {
					Pt.value = !1;
				}
			}
		}
		let J = _(null), an = l(() => {
			let e = J.value?.item_count;
			return typeof e == "number" && Number.isInteger(e) && e >= 0 ? e : null;
		});
		async function on() {
			let t = J.value;
			if (t) try {
				await b.remove(t.id), x.success("Library deleted."), J.value = null, await N();
			} catch (t) {
				x.error(e(t, "Failed to delete library.")), J.value = null;
			}
		}
		function sn(e, t) {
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
		function cn(e, t) {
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
		async function Y(t, n) {
			try {
				let e = await sn(t, n);
				if (A) return;
				x.success(e.message || cn(n, e.job_id)), j(t.id), E[t.id] = 0, Tt(t.id, !1);
				let r = C.value[t.id];
				C.value = {
					...C.value,
					[t.id]: r ? {
						...r,
						status: "queued"
					} : null
				}, M(t.id), At(t.id);
			} catch (t) {
				if (A) return;
				x.error(e(t, "Failed to queue operation."));
			}
		}
		let ln = {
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
		}, X = _(null), Z = l(() => X.value ? ln[X.value.op] : null), un = l(() => X.value && Z.value ? Z.value.message.replace("{name}", X.value.lib.name) : "");
		function dn(e, t) {
			X.value = {
				lib: e,
				op: t
			};
		}
		async function fn() {
			let e = X.value;
			e && (X.value = null, await Y(e.lib, e.op));
		}
		function pn(e) {
			return [
				{
					label: "Rescan",
					onClick: () => void Y(e, "rescan")
				},
				{
					label: "Recheck all metadata",
					onClick: () => void Y(e, "refresh-metadata")
				},
				{
					label: "Prune removed",
					onClick: () => dn(e, "prune")
				},
				{
					label: "Regenerate media assets",
					onClick: () => void Y(e, "regenerate-assets")
				},
				{
					label: "Clear metadata",
					onClick: () => dn(e, "clear-metadata")
				},
				{
					label: "Clear cached artwork",
					onClick: () => dn(e, "clear-artwork")
				},
				{
					label: "Delete all items",
					danger: !0,
					onClick: () => dn(e, "delete-all")
				},
				{
					label: "Delete",
					danger: !0,
					onClick: () => {
						J.value = e;
					}
				}
			];
		}
		let Q = _(null), $ = _([]), mn = _(!1), hn = l(() => Q.value ? `Scan history — ${Q.value.name}` : "Scan history"), gn = l({
			get: () => Q.value !== null,
			set: (e) => {
				e || vn();
			}
		});
		async function _n(t) {
			Q.value = t, $.value = [], mn.value = !0;
			try {
				$.value = await b.scanHistory(t.id);
			} catch (t) {
				x.error(e(t, "Failed to load history."));
			} finally {
				mn.value = !1;
			}
		}
		function vn() {
			Q.value = null, $.value = [];
		}
		return _e(() => {
			qt(), N(), typeof document < "u" && document.addEventListener("visibilitychange", Nt);
		}), ge(() => {
			A = !0;
			for (let e of Object.keys(w)) clearInterval(w[e]), delete w[e];
			for (let e of Object.keys(D)) clearTimeout(D[e]), delete D[e];
			T.clear(), O.clear(), typeof document < "u" && document.removeEventListener("visibilitychange", Nt);
		}), (e, t) => (g(), f("section", we, [
			p("header", Te, [t[11] ||= p("h1", {
				id: "libraries-heading",
				class: "admin-libraries__title"
			}, "Libraries", -1), h(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: en
			}, {
				default: y(() => [...t[10] ||= [m("Add library", -1)]]),
				_: 1
			})]),
			h(ce, {
				links: ye(le).libraries.links,
				details: ye(le).libraries.details
			}, {
				default: y(() => [...t[12] ||= [
					m(" Each library has a set of operations for keeping it in sync with disk and with online metadata. A live percentage is shown while any of them run. Expand ", -1),
					p("strong", null, "“What do these operations do?”", -1),
					m(" below for when to use each. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			t[39] ||= de("<details class=\"admin-libraries__help\" open data-v-8b6896b5><summary class=\"admin-libraries__help-summary\" data-v-8b6896b5>What do these operations do?</summary><dl class=\"admin-libraries__help-list\" data-v-8b6896b5><dt data-v-8b6896b5>Scan</dt><dd data-v-8b6896b5> Imports new and changed files from disk, keeping every existing item along with its posters, watch progress and favorites. Does <em data-v-8b6896b5>not</em> contact TMDB/IMDB. Run it after you add, rename or remove media. </dd><dt data-v-8b6896b5>Match metadata</dt><dd data-v-8b6896b5> Fetches TMDB/IMDB details and artwork <em data-v-8b6896b5>only</em> for items that don’t have metadata yet — already-matched items are skipped. Run it after a Scan to fill in the new items. </dd><dt data-v-8b6896b5>Recheck all metadata</dt><dd data-v-8b6896b5> Forces a fresh metadata fetch for <em data-v-8b6896b5>every</em> item: updates existing entries and backfills newly-tracked fields (episode stills, trailers, logos, certifications). Use it after a metadata feature update or to refresh stale data. </dd><dt data-v-8b6896b5>Rescan</dt><dd data-v-8b6896b5> Re-scans from disk and prunes only the items whose files are truly gone. <strong data-v-8b6896b5>Non-destructive</strong> — surviving items keep their watch progress, favorites and metadata, and an unmounted drive won’t wipe the library. Use it to repair a library that has drifted out of sync. </dd><dt data-v-8b6896b5>Prune removed</dt><dd data-v-8b6896b5> Removes only the items whose files no longer exist, without a full rescan. </dd><dt data-v-8b6896b5>Regenerate media assets</dt><dd data-v-8b6896b5> Re-creates the file-based media assets (chapter thumbnails, trickplay sprite, Roku BIF) for the library’s existing items. <strong data-v-8b6896b5>Idempotent</strong> — firing it while a regeneration is already queued is a no-op success, not an error. </dd><dt data-v-8b6896b5>Clear metadata</dt><dd data-v-8b6896b5> Resets items to filesystem basics (the items and your watch data are kept) so a later Match metadata can re-fetch cleanly. </dd><dt data-v-8b6896b5>Clear cached artwork</dt><dd data-v-8b6896b5> Deletes locally cached images to free disk space; they are re-downloaded on the next metadata match. </dd><dt class=\"admin-libraries__help-danger\" data-v-8b6896b5>Delete all items</dt><dd data-v-8b6896b5><strong data-v-8b6896b5>Destructive.</strong> Removes every item in the library <em data-v-8b6896b5>and</em> its watch progress, favorites and ratings. Only use this for a full reset. </dd></dl></details>", 1),
			wt.value ? (g(), f("div", Ee, [h(oe, {
				variant: "text",
				lines: 6
			})])) : S.value ? (g(), u(se, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load libraries",
				description: S.value
			}, {
				actions: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: N
				}, {
					default: y(() => [...t[13] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : Ct.value.length === 0 ? (g(), u(se, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add one to get started."
			}, {
				actions: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: en
				}, {
					default: y(() => [...t[14] ||= [m("Add library", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (g(), f("table", De, [t[20] ||= p("thead", null, [p("tr", null, [
				p("th", { scope: "col" }, "Name"),
				p("th", { scope: "col" }, "Type"),
				p("th", { scope: "col" }, "Paths"),
				p("th", { scope: "col" }, "Status"),
				p("th", {
					scope: "col",
					class: "admin-libraries__actions-col"
				}, "Actions")
			])], -1), p("tbody", null, [(g(!0), f(c, null, ve(Ct.value, (e) => (g(), f("tr", { key: e.id }, [
				p("td", null, v(e.name), 1),
				p("td", null, v(e.type), 1),
				p("td", null, v(e.paths?.length ?? 0) + " paths", 1),
				p("td", null, [p("span", {
					class: me(["admin-libraries__status", { "admin-libraries__status--stale": k.value[e.id] === !0 }]),
					"data-stale": k.value[e.id] === !0 ? "true" : "false",
					"data-testid": `status-${e.id}`
				}, [
					h(a, { tone: ht(C.value[e.id]) }, {
						default: y(() => [m(v(mt(C.value[e.id])), 1)]),
						_: 2
					}, 1032, ["tone"]),
					C.value[e.id]?.status === "failed" && C.value[e.id]?.error ? (g(), f("span", ke, v(C.value[e.id]?.error), 1)) : yt(C.value[e.id]) ? (g(), f("span", {
						key: 1,
						class: "admin-libraries__progress",
						"data-testid": `progress-${e.id}`
					}, [
						p("span", {
							class: "admin-libraries__progress-bar",
							role: "progressbar",
							"aria-valuenow": bt(C.value[e.id]),
							"aria-valuemin": "0",
							"aria-valuemax": "100",
							"aria-label": `Scan progress for ${e.name}`
						}, [p("span", {
							class: "admin-libraries__progress-fill",
							style: he({ width: bt(C.value[e.id]) + "%" })
						}, null, 4)], 8, je),
						p("span", Me, v(bt(C.value[e.id])) + "% · " + v(xt(C.value[e.id])), 1),
						St(C.value[e.id]) ? (g(), f("span", Ne, v(St(C.value[e.id])), 1)) : d("", !0)
					], 8, Ae)) : d("", !0),
					vt(C.value[e.id]) ? (g(), f("span", {
						key: 2,
						class: "admin-libraries__failed",
						"data-testid": `failed-${e.id}`,
						role: "status"
					}, [h(a, { tone: "warning" }, {
						default: y(() => [m(v(vt(C.value[e.id])), 1)]),
						_: 2
					}, 1024)], 8, Pe)) : d("", !0)
				], 10, Oe)]),
				p("td", null, [p("div", Fe, [
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => tn(e)
					}, {
						default: y(() => [...t[15] ||= [m(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Scan ${e.name}`,
						onClick: (t) => Y(e, "scan")
					}, {
						default: y(() => [...t[16] ||= [m(" Scan ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Match metadata for ${e.name}`,
						onClick: (t) => Y(e, "metadata")
					}, {
						default: y(() => [...t[17] ||= [m(" Match metadata ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(re, { items: pn(e) }, {
						default: y(() => [h(o, {
							variant: "ghost",
							size: "sm",
							"right-icon": "chevron-down",
							"aria-label": `More actions for ${e.name}`
						}, {
							default: y(() => [...t[18] ||= [m(" More ", -1)]]),
							_: 1
						}, 8, ["aria-label"])]),
						_: 2
					}, 1032, ["items"]),
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `History for ${e.name}`,
						onClick: (t) => _n(e)
					}, {
						default: y(() => [...t[19] ||= [m(" History ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])),
			h(s, {
				modelValue: P.value,
				"onUpdate:modelValue": t[4] ||= (e) => P.value = e,
				title: Ft.value,
				onClose: nn
			}, {
				footer: y(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: nn
				}, {
					default: y(() => [...t[30] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: "solid",
					size: "sm",
					loading: Pt.value,
					onClick: rn
				}, {
					default: y(() => [m(v(F.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [p("form", {
					class: "admin-libraries__form",
					onSubmit: Ce(rn, ["prevent"])
				}, [
					p("label", Ie, [t[21] ||= p("span", { class: "admin-libraries__label" }, "Name", -1), Se(p("input", {
						"onUpdate:modelValue": t[0] ||= (e) => I.value = e,
						type: "text",
						class: "admin-libraries__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[be, I.value]])]),
					p("div", Le, [
						t[22] ||= p("span", { class: "admin-libraries__label" }, "Type", -1),
						F.value ? (g(), f("input", {
							key: 0,
							class: "admin-libraries__input",
							value: It.value,
							readonly: "",
							"aria-readonly": "true",
							"aria-label": "Type"
						}, null, 8, Re)) : (g(), u(ie, {
							key: 1,
							"model-value": L.value,
							options: ft.value,
							label: "Type",
							"onUpdate:modelValue": t[1] ||= (e) => L.value = String(e)
						}, null, 8, ["model-value", "options"])),
						F.value ? (g(), f("span", ze, "Type cannot be changed.")) : d("", !0)
					]),
					p("label", Be, [t[23] ||= p("span", { class: "admin-libraries__label" }, "Paths (one per line)", -1), Se(p("textarea", {
						"onUpdate:modelValue": t[2] ||= (e) => R.value = e,
						class: "admin-libraries__textarea",
						rows: "4",
						autocomplete: "off",
						placeholder: "/media/movies"
					}, null, 512), [[be, R.value]])]),
					L.value === "series" ? (g(), f("div", Ve, [h(ae, {
						modelValue: z.value,
						"onUpdate:modelValue": t[3] ||= (e) => z.value = e,
						label: "Each series is in its own folder"
					}, null, 8, ["modelValue"]), t[24] ||= p("span", { class: "admin-libraries__hint-text" }, " Use each top-level folder name as the series title to improve metadata matching. ", -1)])) : d("", !0),
					ye(fe).has(L.value) ? (g(), f("div", He, [h(ae, {
						"model-value": B.value,
						label: "Automatically generate collections from TMDB box sets",
						"onUpdate:modelValue": Qt
					}, null, 8, ["model-value"]), t[25] ||= p("span", { class: "admin-libraries__hint-text" }, " When on, items that match a TMDB box set (e.g. a trilogy) are grouped into a collection during scanning. Turn it off to skip collection generation for this library. ", -1)])) : d("", !0),
					p("div", Ue, [
						t[26] ||= p("span", { class: "admin-libraries__label" }, "Metadata source priority", -1),
						t[27] ||= p("p", { class: "admin-libraries__hint-text" }, " The order metadata sources are tried for this library. The first source with a value for a field wins. Leave as the default to use the server-wide order, or reorder / remove sources to override it just for this library. ", -1),
						h(ee, {
							"model-value": Kt.value,
							available: Gt.value,
							label: `${L.value} sources`,
							"onUpdate:modelValue": Yt
						}, null, 8, [
							"model-value",
							"available",
							"label"
						])
					]),
					G.value.length ? (g(), f("div", We, [
						t[28] ||= p("span", { class: "admin-libraries__label" }, "Artwork types", -1),
						t[29] ||= p("p", { class: "admin-libraries__hint-text" }, " Which artwork types this library downloads and stores during scan and metadata matching. Unchecked types are skipped. Leave as-is to use the defaults. ", -1),
						p("ul", Ge, [(g(!0), f(c, null, ve(G.value, (e) => (g(), f("li", {
							key: e.type,
							class: "admin-libraries__imagetype"
						}, [p("label", Ke, [p("input", {
							type: "checkbox",
							class: "admin-libraries__checkbox-input",
							checked: K.value[e.type] ?? !1,
							"aria-label": e.label,
							onChange: (t) => Ut(e.type, t.target.checked)
						}, null, 40, qe), p("span", Je, [p("span", Ye, v(e.label), 1), e.providers.length ? (g(), f("span", Xe, v(e.providers.join(", ")), 1)) : d("", !0)])])]))), 128))])
					])) : d("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			h(s, {
				"model-value": J.value !== null,
				title: "Delete library",
				size: "sm",
				"onUpdate:modelValue": t[6] ||= (e) => J.value = null
			}, {
				footer: y(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: t[5] ||= (e) => J.value = null
				}, {
					default: y(() => [...t[34] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: "danger",
					size: "sm",
					onClick: on
				}, {
					default: y(() => [...t[35] ||= [m("Delete", -1)]]),
					_: 1
				})]),
				default: y(() => [p("p", null, [
					t[31] ||= m(" Delete library ", -1),
					p("strong", null, v(J.value?.name), 1),
					t[32] ||= m(),
					an.value === null ? (g(), f(c, { key: 1 }, [m("and every item it contains")], 64)) : (g(), f(c, { key: 0 }, [m("and all " + v(an.value?.toLocaleString()) + " of its items", 1)], 64)),
					t[33] ||= m(" — including all watch progress, favorites and ratings? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			h(s, {
				"model-value": X.value !== null,
				title: Z.value?.title ?? "",
				size: "sm",
				"onUpdate:modelValue": t[8] ||= (e) => X.value = null
			}, {
				footer: y(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: t[7] ||= (e) => X.value = null
				}, {
					default: y(() => [...t[36] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: Z.value?.danger ? "danger" : "solid",
					size: "sm",
					onClick: fn
				}, {
					default: y(() => [m(v(Z.value?.confirmLabel ?? "Confirm"), 1)]),
					_: 1
				}, 8, ["variant"])]),
				default: y(() => [p("p", null, v(un.value), 1)]),
				_: 1
			}, 8, ["model-value", "title"]),
			h(s, {
				modelValue: gn.value,
				"onUpdate:modelValue": t[9] ||= (e) => gn.value = e,
				title: hn.value,
				size: "lg"
			}, {
				footer: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					onClick: vn
				}, {
					default: y(() => [...t[38] ||= [m("Close", -1)]]),
					_: 1
				})]),
				default: y(() => [mn.value ? (g(), f("div", Ze, [h(oe, {
					variant: "text",
					lines: 4
				})])) : $.value.length === 0 ? (g(), u(se, {
					key: 1,
					icon: "list",
					title: "No scans yet"
				})) : (g(), f("table", Qe, [t[37] ||= p("thead", null, [p("tr", null, [
					p("th", { scope: "col" }, "Type"),
					p("th", { scope: "col" }, "Status"),
					p("th", { scope: "col" }, "Failed"),
					p("th", { scope: "col" }, "Queued"),
					p("th", { scope: "col" }, "Completed"),
					p("th", { scope: "col" }, "Error")
				])], -1), p("tbody", null, [(g(!0), f(c, null, ve($.value, (e) => (g(), f("tr", { key: e.id }, [
					p("td", { "data-testid": `history-type-${e.id}` }, v(_t(e.type)), 9, $e),
					p("td", null, [h(a, { tone: ht(e) }, {
						default: y(() => [m(v(mt(e)), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					p("td", { "data-testid": `history-failed-${e.id}` }, [vt(e) ? (g(), u(a, {
						key: 0,
						tone: "warning"
					}, {
						default: y(() => [m(v(vt(e)), 1)]),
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
}), [["__scopeId", "data-v-8b6896b5"]]);
export { ot as default };

//# sourceMappingURL=LibrariesPage-Ba6BmJQH.js.map