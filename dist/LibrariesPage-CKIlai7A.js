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
import { Fragment as c, computed as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createStaticVNode as de, createTextVNode as m, createVNode as h, defineComponent as fe, inject as pe, normalizeStyle as me, onBeforeUnmount as he, onMounted as ge, openBlock as g, ref as _, renderList as _e, toDisplayString as v, unref as ve, vModelText as ye, watch as be, withCtx as y, withDirectives as xe, withModifiers as Se } from "vue";
// src/pages/admin/LibrariesPage.vue?vue&type=script&setup=true&lang.ts
var Ce = {
	class: "admin-libraries",
	"aria-labelledby": "libraries-heading"
}, we = { class: "admin-libraries__head" }, Te = {
	key: 0,
	class: "admin-libraries__skel"
}, Ee = {
	key: 3,
	class: "admin-libraries__table",
	"aria-label": "Libraries"
}, De = ["data-testid"], Oe = {
	key: 0,
	class: "admin-libraries__error"
}, ke = ["data-testid"], Ae = ["aria-valuenow", "aria-label"], je = { class: "admin-libraries__progress-meta" }, Me = {
	key: 0,
	class: "admin-libraries__progress-file"
}, Ne = ["data-testid"], Pe = { class: "admin-libraries__actions" }, Fe = { class: "admin-libraries__field" }, Ie = { class: "admin-libraries__field" }, Le = ["value"], Re = {
	key: 2,
	class: "admin-libraries__hint-text"
}, ze = { class: "admin-libraries__field" }, Be = {
	key: 0,
	class: "admin-libraries__field"
}, Ve = {
	key: 1,
	class: "admin-libraries__field"
}, He = { class: "admin-libraries__field" }, Ue = {
	key: 2,
	class: "admin-libraries__field"
}, We = {
	class: "admin-libraries__imagetypes",
	role: "group",
	"aria-label": "Artwork types"
}, Ge = { class: "admin-libraries__checkbox" }, Ke = [
	"checked",
	"aria-label",
	"onChange"
], qe = { class: "admin-libraries__checkbox-text" }, Je = { class: "admin-libraries__checkbox-label" }, Ye = {
	key: 0,
	class: "admin-libraries__checkbox-providers"
}, Xe = {
	key: 0,
	class: "admin-libraries__skel"
}, Ze = {
	key: 2,
	class: "admin-libraries__table",
	"aria-label": "Scan history"
}, Qe = ["data-testid"], $e = ["data-testid"], et = { class: "admin-libraries__date" }, tt = { class: "admin-libraries__date" }, nt = 2e3, b = /*#__PURE__*/ ue(/* @__PURE__ */ fe({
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
		]), b = ue, x = pe("apiBase", ""), rt = l(() => typeof x == "string" ? x : x?.value ?? ""), it = b.client ?? new t({ baseUrl: rt.value }), S = new r(it), at = new te(it), C = ne(), ot = l(() => b.pollIntervalMs ?? nt), st = l(() => n.map((e) => ({
			value: e,
			label: e
		})));
		function ct(e) {
			return e === "completed" || e === "failed";
		}
		function lt(e) {
			if (!e) return "Idle";
			switch (e.status) {
				case "queued": return "Queued";
				case "running": return "Running";
				case "completed": return "Completed";
				case "failed": return "Failed";
				default: return e.status;
			}
		}
		function ut(e) {
			if (!e) return "neutral";
			switch (e.status) {
				case "queued":
				case "running": return "info";
				case "completed": return "success";
				case "failed": return "error";
				default: return "neutral";
			}
		}
		let dt = {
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
		function ft(e) {
			return dt[e] ?? e;
		}
		function w(e) {
			let t = e?.items_failed ?? 0;
			return !Number.isFinite(t) || t <= 0 ? "" : `${i(t, "file", "files")} could not be indexed`;
		}
		function pt(e) {
			return !!e && e.status === "running" && (e.items_found ?? 0) > 0;
		}
		function T(e) {
			if (!pt(e) || !e) return 0;
			let t = e.items_updated / e.items_found * 100;
			return Math.max(0, Math.min(100, Math.round(t)));
		}
		function mt(e) {
			return e ? `${e.items_updated} / ${e.items_found}` : "";
		}
		function ht(e) {
			let t = e?.current_path;
			if (!t) return "";
			let n = t.split("/");
			return n[n.length - 1] || t;
		}
		let E = _([]), gt = _(!0), D = _(null), O = _({}), k = {}, A = /* @__PURE__ */ new Set();
		function _t(e) {
			let t = k[e];
			t !== void 0 && (clearInterval(t), delete k[e]), A.delete(e);
		}
		async function vt(e) {
			try {
				let t = await S.scanStatus(e);
				O.value = {
					...O.value,
					[e]: t
				}, (t === null || ct(t.status)) && _t(e);
			} catch {
				_t(e);
			}
		}
		function yt(e) {
			k[e] === void 0 && (k[e] = setInterval(() => {
				vt(e);
			}, ot.value));
		}
		function bt() {
			for (let e of Object.keys(k)) clearInterval(k[e]), delete k[e], A.add(e);
		}
		function xt() {
			for (let e of A) yt(e);
			A.clear();
		}
		function St() {
			document.hidden ? bt() : xt();
		}
		async function j() {
			gt.value = !0, D.value = null;
			try {
				let e = await S.list();
				E.value = e, At(e), await Promise.all(e.map(async (e) => {
					try {
						let t = await S.scanStatus(e.id);
						O.value = {
							...O.value,
							[e.id]: t
						}, t !== null && !ct(t.status) && yt(e.id);
					} catch {}
				}));
			} catch (t) {
				D.value = e(t, "Failed to load libraries."), C.error(D.value);
			} finally {
				gt.value = !1;
			}
		}
		let M = _(!1), N = _(null), P = _(""), F = _(n[0]), I = _(""), L = _(!1), R = _(!0), z = _(!1), Ct = _(!1), wt = l(() => N.value ? "Edit library" : "Add library"), Tt = l(() => N.value ? String(N.value.type) : F.value), B = _([]), V = _([]), H = _(!1), Et = _({}), Dt = l(() => N.value ? String(N.value.type) : F.value);
		function Ot(e, t, n) {
			let r = { ...e };
			return n.length ? r[t] = n : delete r[t], Object.keys(r).length ? r : null;
		}
		let kt = _(!1), U = _([]), W = _({}), G = _(!1);
		function At(e) {
			let t = e.find((e) => Array.isArray(e.image_types?.available) && e.image_types.available.length > 0);
			t?.image_types?.available && (U.value = t.image_types.available);
		}
		function jt(e) {
			let t = e?.image_types?.available ?? U.value;
			t.length && (U.value = t);
			let n = e?.image_types?.enabled ?? U.value.filter((e) => e.default).map((e) => e.type), r = {};
			for (let e of U.value) r[e.type] = n.includes(e.type);
			W.value = r, G.value = !1;
		}
		function Mt(e, t) {
			W.value = {
				...W.value,
				[e]: t
			}, G.value = !0;
		}
		let Nt = [
			"imdb",
			"tmdb",
			"tvdb"
		], Pt = l(() => F.value === "music" ? B.value.filter((e) => !Nt.includes(e)) : B.value), Ft = l(() => V.value.filter((e) => Pt.value.includes(e)));
		async function It() {
			if (!kt.value) {
				kt.value = !0;
				try {
					B.value = await at.listSources();
				} catch {
					B.value = [];
				}
			}
		}
		function Lt(e) {
			let t = e?.options?.metadata_priority, n = t && typeof t == "object" && !Array.isArray(t) ? t : {};
			Et.value = { ...n };
			let r = e ? String(e.type) : F.value, i = Array.isArray(n[r]) ? n[r].filter((e) => typeof e == "string") : [];
			V.value = i.length ? i : B.value.slice(), H.value = !1;
		}
		function Rt(e) {
			V.value = e, H.value = !0;
		}
		be(B, () => {
			M.value && !H.value && V.value.length === 0 && (V.value = B.value.slice());
		});
		function zt(e) {
			return typeof e == "boolean" ? e : typeof e == "number" ? e === 1 : typeof e == "string" && [
				"1",
				"true",
				"yes",
				"on"
			].includes(e.trim().toLowerCase());
		}
		function Bt(e) {
			R.value = !e?.auto_collections || zt(e.auto_collections.enabled), z.value = !1;
		}
		function Vt(e) {
			R.value = e, z.value = !0;
		}
		function Ht() {
			return I.value.split("\n").map((e) => e.trim()).filter((e) => e.length > 0);
		}
		function Ut() {
			N.value = null, P.value = "", F.value = n[0], I.value = "", L.value = !1, Lt(null), jt(null), Bt(null), M.value = !0;
		}
		function Wt(e) {
			N.value = e, P.value = e.name;
			let t = n.find((t) => t === e.type);
			F.value = t ?? n[0], I.value = e.paths?.join("\n") ?? "", L.value = zt(e.options?.series_per_directory), Lt(e), jt(e), Bt(e), M.value = !0;
		}
		function K() {
			M.value = !1, N.value = null;
		}
		async function Gt() {
			if (!P.value.trim()) {
				C.error("Name is required.");
				return;
			}
			let t = Ht();
			if (t.length === 0) C.error("Select at least one path.");
			else {
				Ct.value = !0;
				try {
					let e = N.value, n = F.value === "series", r = fe.has(F.value);
					if (e) {
						let i = {
							name: P.value,
							paths: t
						};
						n && (i.series_per_directory = L.value), H.value && (i.metadata_priority = Ot(Et.value, Dt.value, V.value)), G.value && (i.image_types = { ...W.value }), r && z.value && (i.autoCollections = R.value), await S.update(e.id, i), C.success("Library updated.");
					} else {
						let e = {
							name: P.value,
							type: F.value,
							paths: t
						};
						n && (e.series_per_directory = L.value), H.value && (e.metadata_priority = V.value.length ? { [F.value]: V.value } : null), G.value && (e.image_types = { ...W.value }), r && z.value && (e.autoCollections = R.value);
						let i = await S.create(e);
						C.success(i.message || "Library created.");
					}
					K(), await j();
				} catch (t) {
					C.error(e(t, "Failed to save library."));
				} finally {
					Ct.value = !1;
				}
			}
		}
		let q = _(null), Kt = l(() => {
			let e = q.value?.item_count;
			return typeof e == "number" && Number.isInteger(e) && e >= 0 ? e : null;
		});
		async function qt() {
			let t = q.value;
			if (t) try {
				await S.remove(t.id), C.success("Library deleted."), q.value = null, await j();
			} catch (t) {
				C.error(e(t, "Failed to delete library.")), q.value = null;
			}
		}
		function Jt(e, t) {
			switch (t) {
				case "scan": return S.scan(e.id);
				case "rescan": return S.rescan(e.id);
				case "metadata": return S.matchMetadata(e.id);
				case "refresh-metadata": return S.refreshMetadata(e.id);
				case "prune": return S.prune(e.id);
				case "clear-metadata": return S.clearMetadata(e.id);
				case "clear-artwork": return S.clearArtwork(e.id);
				case "delete-all": return S.deleteAll(e.id);
				case "regenerate-assets": return S.regenerateAssets(e.id);
			}
		}
		function Yt(e, t) {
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
		async function J(t, n) {
			try {
				let e = await Jt(t, n);
				C.success(e.message || Yt(n, e.job_id));
				let r = O.value[t.id];
				O.value = {
					...O.value,
					[t.id]: r ? {
						...r,
						status: "queued"
					} : null
				}, yt(t.id), vt(t.id);
			} catch (t) {
				C.error(e(t, "Failed to queue operation."));
			}
		}
		let Xt = {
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
		}, Y = _(null), X = l(() => Y.value ? Xt[Y.value.op] : null), Zt = l(() => Y.value && X.value ? X.value.message.replace("{name}", Y.value.lib.name) : "");
		function Z(e, t) {
			Y.value = {
				lib: e,
				op: t
			};
		}
		async function Qt() {
			let e = Y.value;
			e && (Y.value = null, await J(e.lib, e.op));
		}
		function $t(e) {
			return [
				{
					label: "Rescan",
					onClick: () => void J(e, "rescan")
				},
				{
					label: "Recheck all metadata",
					onClick: () => void J(e, "refresh-metadata")
				},
				{
					label: "Prune removed",
					onClick: () => Z(e, "prune")
				},
				{
					label: "Regenerate media assets",
					onClick: () => void J(e, "regenerate-assets")
				},
				{
					label: "Clear metadata",
					onClick: () => Z(e, "clear-metadata")
				},
				{
					label: "Clear cached artwork",
					onClick: () => Z(e, "clear-artwork")
				},
				{
					label: "Delete all items",
					danger: !0,
					onClick: () => Z(e, "delete-all")
				},
				{
					label: "Delete",
					danger: !0,
					onClick: () => {
						q.value = e;
					}
				}
			];
		}
		let Q = _(null), $ = _([]), en = _(!1), tn = l(() => Q.value ? `Scan history — ${Q.value.name}` : "Scan history"), nn = l({
			get: () => Q.value !== null,
			set: (e) => {
				e || an();
			}
		});
		async function rn(t) {
			Q.value = t, $.value = [], en.value = !0;
			try {
				$.value = await S.scanHistory(t.id);
			} catch (t) {
				C.error(e(t, "Failed to load history."));
			} finally {
				en.value = !1;
			}
		}
		function an() {
			Q.value = null, $.value = [];
		}
		return ge(() => {
			It(), j(), typeof document < "u" && document.addEventListener("visibilitychange", St);
		}), he(() => {
			for (let e of Object.keys(k)) clearInterval(k[e]), delete k[e];
			typeof document < "u" && document.removeEventListener("visibilitychange", St);
		}), (e, t) => (g(), f("section", Ce, [
			p("header", we, [t[11] ||= p("h1", {
				id: "libraries-heading",
				class: "admin-libraries__title"
			}, "Libraries", -1), h(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: Ut
			}, {
				default: y(() => [...t[10] ||= [m("Add library", -1)]]),
				_: 1
			})]),
			h(ce, {
				links: ve(le).libraries.links,
				details: ve(le).libraries.details
			}, {
				default: y(() => [...t[12] ||= [
					m(" Each library has a set of operations for keeping it in sync with disk and with online metadata. A live percentage is shown while any of them run. Expand ", -1),
					p("strong", null, "“What do these operations do?”", -1),
					m(" below for when to use each. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			t[39] ||= de("<details class=\"admin-libraries__help\" open data-v-0595a1e1><summary class=\"admin-libraries__help-summary\" data-v-0595a1e1>What do these operations do?</summary><dl class=\"admin-libraries__help-list\" data-v-0595a1e1><dt data-v-0595a1e1>Scan</dt><dd data-v-0595a1e1> Imports new and changed files from disk, keeping every existing item along with its posters, watch progress and favorites. Does <em data-v-0595a1e1>not</em> contact TMDB/IMDB. Run it after you add, rename or remove media. </dd><dt data-v-0595a1e1>Match metadata</dt><dd data-v-0595a1e1> Fetches TMDB/IMDB details and artwork <em data-v-0595a1e1>only</em> for items that don’t have metadata yet — already-matched items are skipped. Run it after a Scan to fill in the new items. </dd><dt data-v-0595a1e1>Recheck all metadata</dt><dd data-v-0595a1e1> Forces a fresh metadata fetch for <em data-v-0595a1e1>every</em> item: updates existing entries and backfills newly-tracked fields (episode stills, trailers, logos, certifications). Use it after a metadata feature update or to refresh stale data. </dd><dt data-v-0595a1e1>Rescan</dt><dd data-v-0595a1e1> Re-scans from disk and prunes only the items whose files are truly gone. <strong data-v-0595a1e1>Non-destructive</strong> — surviving items keep their watch progress, favorites and metadata, and an unmounted drive won’t wipe the library. Use it to repair a library that has drifted out of sync. </dd><dt data-v-0595a1e1>Prune removed</dt><dd data-v-0595a1e1> Removes only the items whose files no longer exist, without a full rescan. </dd><dt data-v-0595a1e1>Regenerate media assets</dt><dd data-v-0595a1e1> Re-creates the file-based media assets (chapter thumbnails, trickplay sprite, Roku BIF) for the library’s existing items. <strong data-v-0595a1e1>Idempotent</strong> — firing it while a regeneration is already queued is a no-op success, not an error. </dd><dt data-v-0595a1e1>Clear metadata</dt><dd data-v-0595a1e1> Resets items to filesystem basics (the items and your watch data are kept) so a later Match metadata can re-fetch cleanly. </dd><dt data-v-0595a1e1>Clear cached artwork</dt><dd data-v-0595a1e1> Deletes locally cached images to free disk space; they are re-downloaded on the next metadata match. </dd><dt class=\"admin-libraries__help-danger\" data-v-0595a1e1>Delete all items</dt><dd data-v-0595a1e1><strong data-v-0595a1e1>Destructive.</strong> Removes every item in the library <em data-v-0595a1e1>and</em> its watch progress, favorites and ratings. Only use this for a full reset. </dd></dl></details>", 1),
			gt.value ? (g(), f("div", Te, [h(oe, {
				variant: "text",
				lines: 6
			})])) : D.value ? (g(), u(se, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load libraries",
				description: D.value
			}, {
				actions: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: j
				}, {
					default: y(() => [...t[13] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : E.value.length === 0 ? (g(), u(se, {
				key: 2,
				icon: "film",
				title: "No libraries yet",
				description: "Add one to get started."
			}, {
				actions: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: Ut
				}, {
					default: y(() => [...t[14] ||= [m("Add library", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (g(), f("table", Ee, [t[20] ||= p("thead", null, [p("tr", null, [
				p("th", { scope: "col" }, "Name"),
				p("th", { scope: "col" }, "Type"),
				p("th", { scope: "col" }, "Paths"),
				p("th", { scope: "col" }, "Status"),
				p("th", {
					scope: "col",
					class: "admin-libraries__actions-col"
				}, "Actions")
			])], -1), p("tbody", null, [(g(!0), f(c, null, _e(E.value, (e) => (g(), f("tr", { key: e.id }, [
				p("td", null, v(e.name), 1),
				p("td", null, v(e.type), 1),
				p("td", null, v(e.paths?.length ?? 0) + " paths", 1),
				p("td", null, [p("span", {
					class: "admin-libraries__status",
					"data-testid": `status-${e.id}`
				}, [
					h(a, { tone: ut(O.value[e.id]) }, {
						default: y(() => [m(v(lt(O.value[e.id])), 1)]),
						_: 2
					}, 1032, ["tone"]),
					O.value[e.id]?.status === "failed" && O.value[e.id]?.error ? (g(), f("span", Oe, v(O.value[e.id]?.error), 1)) : pt(O.value[e.id]) ? (g(), f("span", {
						key: 1,
						class: "admin-libraries__progress",
						"data-testid": `progress-${e.id}`
					}, [
						p("span", {
							class: "admin-libraries__progress-bar",
							role: "progressbar",
							"aria-valuenow": T(O.value[e.id]),
							"aria-valuemin": "0",
							"aria-valuemax": "100",
							"aria-label": `Scan progress for ${e.name}`
						}, [p("span", {
							class: "admin-libraries__progress-fill",
							style: me({ width: T(O.value[e.id]) + "%" })
						}, null, 4)], 8, Ae),
						p("span", je, v(T(O.value[e.id])) + "% · " + v(mt(O.value[e.id])), 1),
						ht(O.value[e.id]) ? (g(), f("span", Me, v(ht(O.value[e.id])), 1)) : d("", !0)
					], 8, ke)) : d("", !0),
					w(O.value[e.id]) ? (g(), f("span", {
						key: 2,
						class: "admin-libraries__failed",
						"data-testid": `failed-${e.id}`,
						role: "status"
					}, [h(a, { tone: "warning" }, {
						default: y(() => [m(v(w(O.value[e.id])), 1)]),
						_: 2
					}, 1024)], 8, Ne)) : d("", !0)
				], 8, De)]),
				p("td", null, [p("div", Pe, [
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => Wt(e)
					}, {
						default: y(() => [...t[15] ||= [m(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Scan ${e.name}`,
						onClick: (t) => J(e, "scan")
					}, {
						default: y(() => [...t[16] ||= [m(" Scan ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Match metadata for ${e.name}`,
						onClick: (t) => J(e, "metadata")
					}, {
						default: y(() => [...t[17] ||= [m(" Match metadata ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(re, { items: $t(e) }, {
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
						onClick: (t) => rn(e)
					}, {
						default: y(() => [...t[19] ||= [m(" History ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])),
			h(s, {
				modelValue: M.value,
				"onUpdate:modelValue": t[4] ||= (e) => M.value = e,
				title: wt.value,
				onClose: K
			}, {
				footer: y(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: K
				}, {
					default: y(() => [...t[30] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: "solid",
					size: "sm",
					loading: Ct.value,
					onClick: Gt
				}, {
					default: y(() => [m(v(N.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [p("form", {
					class: "admin-libraries__form",
					onSubmit: Se(Gt, ["prevent"])
				}, [
					p("label", Fe, [t[21] ||= p("span", { class: "admin-libraries__label" }, "Name", -1), xe(p("input", {
						"onUpdate:modelValue": t[0] ||= (e) => P.value = e,
						type: "text",
						class: "admin-libraries__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[ye, P.value]])]),
					p("div", Ie, [
						t[22] ||= p("span", { class: "admin-libraries__label" }, "Type", -1),
						N.value ? (g(), f("input", {
							key: 0,
							class: "admin-libraries__input",
							value: Tt.value,
							readonly: "",
							"aria-readonly": "true",
							"aria-label": "Type"
						}, null, 8, Le)) : (g(), u(ie, {
							key: 1,
							"model-value": F.value,
							options: st.value,
							label: "Type",
							"onUpdate:modelValue": t[1] ||= (e) => F.value = String(e)
						}, null, 8, ["model-value", "options"])),
						N.value ? (g(), f("span", Re, "Type cannot be changed.")) : d("", !0)
					]),
					p("label", ze, [t[23] ||= p("span", { class: "admin-libraries__label" }, "Paths (one per line)", -1), xe(p("textarea", {
						"onUpdate:modelValue": t[2] ||= (e) => I.value = e,
						class: "admin-libraries__textarea",
						rows: "4",
						autocomplete: "off",
						placeholder: "/media/movies"
					}, null, 512), [[ye, I.value]])]),
					F.value === "series" ? (g(), f("div", Be, [h(ae, {
						modelValue: L.value,
						"onUpdate:modelValue": t[3] ||= (e) => L.value = e,
						label: "Each series is in its own folder"
					}, null, 8, ["modelValue"]), t[24] ||= p("span", { class: "admin-libraries__hint-text" }, " Use each top-level folder name as the series title to improve metadata matching. ", -1)])) : d("", !0),
					ve(fe).has(F.value) ? (g(), f("div", Ve, [h(ae, {
						"model-value": R.value,
						label: "Automatically generate collections from TMDB box sets",
						"onUpdate:modelValue": Vt
					}, null, 8, ["model-value"]), t[25] ||= p("span", { class: "admin-libraries__hint-text" }, " When on, items that match a TMDB box set (e.g. a trilogy) are grouped into a collection during scanning. Turn it off to skip collection generation for this library. ", -1)])) : d("", !0),
					p("div", He, [
						t[26] ||= p("span", { class: "admin-libraries__label" }, "Metadata source priority", -1),
						t[27] ||= p("p", { class: "admin-libraries__hint-text" }, " The order metadata sources are tried for this library. The first source with a value for a field wins. Leave as the default to use the server-wide order, or reorder / remove sources to override it just for this library. ", -1),
						h(ee, {
							"model-value": Ft.value,
							available: Pt.value,
							label: `${F.value} sources`,
							"onUpdate:modelValue": Rt
						}, null, 8, [
							"model-value",
							"available",
							"label"
						])
					]),
					U.value.length ? (g(), f("div", Ue, [
						t[28] ||= p("span", { class: "admin-libraries__label" }, "Artwork types", -1),
						t[29] ||= p("p", { class: "admin-libraries__hint-text" }, " Which artwork types this library downloads and stores during scan and metadata matching. Unchecked types are skipped. Leave as-is to use the defaults. ", -1),
						p("ul", We, [(g(!0), f(c, null, _e(U.value, (e) => (g(), f("li", {
							key: e.type,
							class: "admin-libraries__imagetype"
						}, [p("label", Ge, [p("input", {
							type: "checkbox",
							class: "admin-libraries__checkbox-input",
							checked: W.value[e.type] ?? !1,
							"aria-label": e.label,
							onChange: (t) => Mt(e.type, t.target.checked)
						}, null, 40, Ke), p("span", qe, [p("span", Je, v(e.label), 1), e.providers.length ? (g(), f("span", Ye, v(e.providers.join(", ")), 1)) : d("", !0)])])]))), 128))])
					])) : d("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			h(s, {
				"model-value": q.value !== null,
				title: "Delete library",
				size: "sm",
				"onUpdate:modelValue": t[6] ||= (e) => q.value = null
			}, {
				footer: y(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: t[5] ||= (e) => q.value = null
				}, {
					default: y(() => [...t[34] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: "danger",
					size: "sm",
					onClick: qt
				}, {
					default: y(() => [...t[35] ||= [m("Delete", -1)]]),
					_: 1
				})]),
				default: y(() => [p("p", null, [
					t[31] ||= m(" Delete library ", -1),
					p("strong", null, v(q.value?.name), 1),
					t[32] ||= m(),
					Kt.value === null ? (g(), f(c, { key: 1 }, [m("and every item it contains")], 64)) : (g(), f(c, { key: 0 }, [m("and all " + v(Kt.value?.toLocaleString()) + " of its items", 1)], 64)),
					t[33] ||= m(" — including all watch progress, favorites and ratings? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			h(s, {
				"model-value": Y.value !== null,
				title: X.value?.title ?? "",
				size: "sm",
				"onUpdate:modelValue": t[8] ||= (e) => Y.value = null
			}, {
				footer: y(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: t[7] ||= (e) => Y.value = null
				}, {
					default: y(() => [...t[36] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: X.value?.danger ? "danger" : "solid",
					size: "sm",
					onClick: Qt
				}, {
					default: y(() => [m(v(X.value?.confirmLabel ?? "Confirm"), 1)]),
					_: 1
				}, 8, ["variant"])]),
				default: y(() => [p("p", null, v(Zt.value), 1)]),
				_: 1
			}, 8, ["model-value", "title"]),
			h(s, {
				modelValue: nn.value,
				"onUpdate:modelValue": t[9] ||= (e) => nn.value = e,
				title: tn.value,
				size: "lg"
			}, {
				footer: y(() => [h(o, {
					variant: "solid",
					size: "sm",
					onClick: an
				}, {
					default: y(() => [...t[38] ||= [m("Close", -1)]]),
					_: 1
				})]),
				default: y(() => [en.value ? (g(), f("div", Xe, [h(oe, {
					variant: "text",
					lines: 4
				})])) : $.value.length === 0 ? (g(), u(se, {
					key: 1,
					icon: "list",
					title: "No scans yet"
				})) : (g(), f("table", Ze, [t[37] ||= p("thead", null, [p("tr", null, [
					p("th", { scope: "col" }, "Type"),
					p("th", { scope: "col" }, "Status"),
					p("th", { scope: "col" }, "Failed"),
					p("th", { scope: "col" }, "Queued"),
					p("th", { scope: "col" }, "Completed"),
					p("th", { scope: "col" }, "Error")
				])], -1), p("tbody", null, [(g(!0), f(c, null, _e($.value, (e) => (g(), f("tr", { key: e.id }, [
					p("td", { "data-testid": `history-type-${e.id}` }, v(ft(e.type)), 9, Qe),
					p("td", null, [h(a, { tone: ut(e) }, {
						default: y(() => [m(v(lt(e)), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					p("td", { "data-testid": `history-failed-${e.id}` }, [w(e) ? (g(), u(a, {
						key: 0,
						tone: "warning"
					}, {
						default: y(() => [m(v(w(e)), 1)]),
						_: 2
					}, 1024)) : (g(), f(c, { key: 1 }, [m("—")], 64))], 8, $e),
					p("td", et, v(e.queued_at ?? ""), 1),
					p("td", tt, v(e.completed_at ?? ""), 1),
					p("td", null, v(e.error ?? ""), 1)
				]))), 128))])]))]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-0595a1e1"]]);
export { b as default };

//# sourceMappingURL=LibrariesPage-CKIlai7A.js.map