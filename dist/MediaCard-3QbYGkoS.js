import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as u, normalizeStyle as d, onBeforeUnmount as ee, onMounted as f, openBlock as p, ref as m, renderList as h, renderSlot as g, toDisplayString as _, unref as v, vModelText as te, watch as ne, withCtx as y, withDirectives as re, withKeys as b, withModifiers as x } from "vue";
import { RouterLink as ie, routerKey as S, useRouter as C } from "vue-router";
import { n as w, t as T } from "./Icon-CkPyiVbe.js";
import { t as E } from "./ThumbRating-D_V2x1Ce.js";
import { t as D } from "./Menu-MhLXavmB.js";
import { t as O } from "./Tooltip-uv16aRZb.js";
import { a as ae } from "./usePlayerStore-86lwh__m.js";
import { t as k } from "./useUserItemDataStore-C8rMBfLY.js";
import { n as oe } from "./useMessages-D6ZMqcui.js";
import { n as se } from "./useApiBase-BXD5Hbq6.js";
import { t as ce } from "./useAuthStore-DiQ0Wpdx.js";
import { t as le } from "./useToastStore-C-q9iRWV.js";
import { t as A } from "./mediaTypeIcon-BQ9oPXR7.js";
import { t as j } from "./messages-Byi9ufZX.js";
import { t as M } from "./Modal-CKD8t7yb.js";
import { t as N } from "./Button-D2q2A-Hr.js";
import { t as P } from "./Combobox-DuAjKvce.js";
import { t as F } from "./Spinner-asMNFJb2.js";
import { t as I } from "./EmptyState-CWbF6ybR.js";
import { I as L, t as ue } from "./client-DsDCzveM.js";
import { t as R } from "./safeHref-DBJvnC9v.js";
import { t as z } from "./useImageSrc-CaP_4WBe.js";
// src/composables/usePrefetch.ts
function B() {
	let e = l(S, null), t = /* @__PURE__ */ new WeakSet();
	return { prefetch: function(n) {
		if (!e) return;
		let r;
		try {
			r = e.resolve(n).matched;
		} catch {
			return;
		}
		for (let e of r) {
			let n = e.components;
			if (n) {
				for (let e of Object.values(n)) if (!(typeof e != "function" || t.has(e))) {
					t.add(e);
					try {
						let t = e();
						t && typeof t.then == "function" && t.catch(() => {});
					} catch {}
				}
			}
		}
	} };
}
// src/components/media-poster.ts
var V = "(max-width: 600px) 45vw, 200px";
function H(e) {
	if (e == null) return;
	if (typeof e == "string") {
		let t = e.trim();
		return t.length ? t : void 0;
	}
	let t = typeof e.url == "string" ? e.url.trim() : "";
	if (t) return typeof e.width == "number" && Number.isFinite(e.width) && e.width > 0 ? `${t} ${Math.round(e.width)}w` : typeof e.density == "number" && Number.isFinite(e.density) && e.density > 0 ? `${t} ${function(e) {
		return Number(e.toFixed(3)).toString();
	}(e.density)}x` : t;
}
function U(e) {
	if (e == null) return;
	if (typeof e == "string") {
		let t = e.trim();
		return t.length ? t : void 0;
	}
	if (!Array.isArray(e)) return;
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		let e = H(r);
		e && !n.has(e) && (n.add(e), t.push(e));
	}
	return t.length ? t.join(", ") : void 0;
}
function de(e, t) {
	let n = U(e);
	if (!n) return {};
	let r = typeof t == "string" ? t.trim() : "";
	return r ? {
		srcset: n,
		sizes: r
	} : function(e) {
		return /(?:^|,)\s*\S+\s+\d+w(?=\s*(?:,|$))/.test(e);
	}(n) ? {
		srcset: n,
		sizes: V
	} : { srcset: n };
}
// src/components/mediaItemMenu.ts
var W = {
	addToPlaylist: "addToPlaylist",
	markWatched: "markWatched",
	markUnwatched: "markUnwatched",
	download: "download",
	missingEpisodes: "missingEpisodes",
	shuffle: "shuffle",
	matchMetadata: "matchMetadata",
	editMetadata: "editMetadata",
	editImages: "editImages",
	exploreData: "exploreData",
	remove: "remove"
};
j.itemActions.addToPlaylist, j.itemActions.markWatched, j.itemActions.markUnwatched, j.itemActions.download, j.itemActions.missingEpisodes, j.player.shuffle, j.itemActions.matchMetadata, j.itemActions.editMetadata, j.itemActions.editImages, j.itemActions.exploreData, j.itemActions.remove;
function G(e, t, n) {
	let r = W, i = {
		addToPlaylist: n("itemActions.addToPlaylist"),
		markWatched: n("itemActions.markWatched"),
		markUnwatched: n("itemActions.markUnwatched"),
		download: n("itemActions.download"),
		missingEpisodes: n("itemActions.missingEpisodes"),
		shuffle: n("player.shuffle"),
		matchMetadata: n("itemActions.matchMetadata"),
		editMetadata: n("itemActions.editMetadata"),
		editImages: n("itemActions.editImages"),
		exploreData: n("itemActions.exploreData"),
		remove: n("itemActions.remove")
	}, a = (e, t = {}) => ({
		key: e,
		label: i[e],
		...t
	}), o = [
		a(r.addToPlaylist),
		a(t.isWatched ? r.markUnwatched : r.markWatched),
		a(r.download)
	];
	return t.isSeriesOrSeason && o.push(a(r.missingEpisodes)), o.push(a(r.shuffle)), t.isAdmin && (o.push(a(r.matchMetadata)), o.push(a(r.editMetadata)), t.canChoosePoster && o.push(a(r.editImages)), o.push(a(r.exploreData)), e.canDelete && o.push(a(r.remove, { danger: !0 }))), o;
}
// src/utils/playlistPermissions.ts
function K(e, t, n) {
	return n ? !0 : t === null || e === null ? !1 : e === t;
}
// src/components/PlaylistPickerModal.vue?vue&type=script&setup=true&lang.ts
var q = { class: "playlist-picker" }, J = {
	key: 0,
	class: "playlist-picker__target"
}, et = ["aria-label"], tt = ["aria-checked", "tabindex"], nt = ["aria-checked", "tabindex"], rt = {
	key: 1,
	class: "playlist-picker__panel"
}, it = {
	key: 1,
	class: "playlist-picker__error",
	role: "alert"
}, at = {
	key: 2,
	class: "playlist-picker__panel"
}, Y = {
	key: 0,
	class: "playlist-picker__error",
	role: "alert"
}, ot = {
	key: 1,
	class: "playlist-picker__field"
}, st = { class: "playlist-picker__label" }, X = ["placeholder"], ct = /*#__PURE__*/ w(/* @__PURE__ */ c({
	__name: "PlaylistPickerModal",
	props: {
		modelValue: { type: Boolean },
		item: {},
		client: {}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: c }) {
		let l = e, d = c, ee = se(), f = le(), { t: h } = oe(), g = ce(), x = C();
		function S(e) {
			return K(e.created_by, g.user?.id ?? null, g.isAdmin);
		}
		let w = t(() => x?.hasRoute("playlists") === !0);
		function T() {
			return l.client ? l.client : new ue({ baseUrl: ee.value });
		}
		let E = m("existing"), D = m(null), O = m(null);
		function ae(e) {
			switch (e.key) {
				case "ArrowLeft":
				case "ArrowUp":
					e.preventDefault(), E.value = "existing", D.value?.focus();
					break;
				case "ArrowRight":
				case "ArrowDown": e.preventDefault(), E.value = "new", O.value?.focus();
			}
		}
		let k = m([]), A = m(!1), j = m(null), R = m(null), z = m(""), B = m(!1), V = t(() => typeof l.item?.library_id == "string" && l.item.library_id.trim() !== ""), H = t(() => k.value.map((e) => ({
			value: e.id,
			label: S(e) ? e.name : h("playlist.sharedReadOnly", { name: e.name }),
			disabled: !S(e)
		}))), U = t(() => B.value || !l.item ? !1 : E.value === "existing" ? R.value !== null : V.value && z.value.trim() !== "");
		ne(() => l.modelValue, (e) => {
			e && (E.value = "existing", R.value = null, z.value = "", de());
		}, { immediate: !0 });
		async function de() {
			A.value = !0, j.value = null;
			try {
				k.value = await T().getPlaylists(), R.value = k.value.find((e) => S(e))?.id ?? null;
			} catch (e) {
				j.value = L(e, h("playlist.loadListFailed"));
			} finally {
				A.value = !1;
			}
		}
		function W() {
			d("update:modelValue", !1);
		}
		async function G() {
			let e = l.item;
			if (e && !B.value) {
				B.value = !0;
				try {
					E.value === "existing" ? await ct(e, R.value) : await lt(e, z.value.trim());
				} finally {
					B.value = !1;
				}
			}
		}
		async function ct(e, t) {
			if (!t) return;
			let n = k.value.find((e) => e.id === t);
			if (n && S(n)) try {
				await T().addToPlaylist(t, e.id), f.success(h("playlist.addedTo", { name: n.name })), W();
			} catch (e) {
				f.error(h("playlist.addFailed"), { message: L(e) });
			}
		}
		async function lt(e, t) {
			if (!V.value || t === "") return;
			let n = T(), r;
			try {
				r = await n.createPlaylist(t, e.library_id);
			} catch (e) {
				f.error(h("playlist.createFailed"), { message: L(e) });
				return;
			}
			try {
				await n.addToPlaylist(r.id, e.id), f.success(h("playlist.addedTo", { name: r.name })), W();
			} catch (e) {
				let t = L(e);
				f.error(h("playlist.createdAddFailed"), {
					message: t,
					duration: 1e4,
					action: {
						label: h("playlist.deleteEmpty"),
						onClick: () => {
							n.deletePlaylist(r.id).then(() => f.success(h("playlist.emptyDeleted"))).catch((e) => f.error(h("playlist.emptyDeleteFailed"), { message: L(e) }));
						}
					}
				}), W();
			}
		}
		return (t, c) => (p(), n(M, {
			"model-value": e.modelValue,
			title: v(h)("itemActions.addToPlaylist"),
			size: "sm",
			"onUpdate:modelValue": c[5] ||= (e) => d("update:modelValue", e),
			onClose: W
		}, {
			footer: y(() => [
				w.value ? (p(), n(v(ie), {
					key: 0,
					class: "playlist-picker__manage",
					to: { name: "playlists" },
					"data-testid": "picker-manage-playlists",
					onClick: c[4] ||= (e) => W()
				}, {
					default: y(() => [o(_(v(h)("playlist.manage")), 1)]),
					_: 1
				})) : r("", !0),
				s(N, {
					variant: "ghost",
					size: "sm",
					onClick: W
				}, {
					default: y(() => [o(_(v(h)("confirm.cancel")), 1)]),
					_: 1
				}),
				s(N, {
					variant: "solid",
					size: "sm",
					disabled: !U.value,
					loading: B.value,
					onClick: G
				}, {
					default: y(() => [o(_(v(h)("playlist.add")), 1)]),
					_: 1
				}, 8, ["disabled", "loading"])
			]),
			default: y(() => [a("div", q, [
				e.item ? (p(), i("p", J, _(e.item.name), 1)) : r("", !0),
				a("div", {
					class: "playlist-picker__tabs",
					role: "radiogroup",
					"aria-label": v(h)("playlist.pickerChoice"),
					onKeydown: ae
				}, [a("button", {
					ref_key: "existingOptionEl",
					ref: D,
					type: "button",
					role: "radio",
					class: u(["playlist-picker__tab", { "playlist-picker__tab--active": E.value === "existing" }]),
					"aria-checked": E.value === "existing",
					tabindex: E.value === "existing" ? 0 : -1,
					onClick: c[0] ||= (e) => E.value = "existing"
				}, _(v(h)("playlist.existingTab")), 11, tt), a("button", {
					ref_key: "newOptionEl",
					ref: O,
					type: "button",
					role: "radio",
					class: u(["playlist-picker__tab", { "playlist-picker__tab--active": E.value === "new" }]),
					"aria-checked": E.value === "new",
					tabindex: E.value === "new" ? 0 : -1,
					onClick: c[1] ||= (e) => E.value = "new"
				}, _(v(h)("playlist.newTab")), 11, nt)], 40, et),
				E.value === "existing" ? (p(), i("div", rt, [A.value ? (p(), n(F, {
					key: 0,
					label: v(h)("playlist.loadingPlaylists")
				}, null, 8, ["label"])) : j.value ? (p(), i("p", it, _(j.value), 1)) : k.value.length === 0 ? (p(), n(I, {
					key: 2,
					icon: "list",
					title: v(h)("playlist.noPlaylistsTitle"),
					description: v(h)("playlist.noPlaylistsHint")
				}, null, 8, ["title", "description"])) : (p(), n(P, {
					key: 3,
					modelValue: R.value,
					"onUpdate:modelValue": c[2] ||= (e) => R.value = e,
					options: H.value,
					label: v(h)("playlist.selectLabel"),
					placeholder: v(h)("playlist.selectPlaceholder")
				}, null, 8, [
					"modelValue",
					"options",
					"label",
					"placeholder"
				]))])) : (p(), i("div", at, [V.value ? (p(), i("label", ot, [a("span", st, _(v(h)("playlist.nameLabel")), 1), re(a("input", {
					"onUpdate:modelValue": c[3] ||= (e) => z.value = e,
					type: "text",
					class: "playlist-picker__input",
					placeholder: v(h)("playlist.namePlaceholder"),
					autocomplete: "off",
					onKeyup: b(G, ["enter"])
				}, null, 40, X), [[te, z.value]])])) : (p(), i("p", Y, _(v(h)("playlist.noLibraryId")), 1))]))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-4548785a"]]), lt = { class: "media-card__poster" }, ut = [
	"href",
	"aria-label",
	"onClick"
], dt = { class: "visually-hidden" }, en = ["href", "aria-label"], tn = { class: "visually-hidden" }, nn = [
	"src",
	"srcset",
	"sizes",
	"alt",
	"loading",
	"fetchpriority"
], rn = {
	key: 3,
	class: "media-card__fallback",
	"aria-hidden": "true"
}, an = { class: "media-card__badges" }, on = {
	key: 0,
	class: "media-card__badge media-card__badge--new"
}, sn = {
	key: 1,
	class: "media-card__badge media-card__badge--quality"
}, cn = ["aria-valuenow", "aria-label"], ln = { class: "media-card__overlay" }, un = { class: "media-card__title" }, dn = { class: "media-card__meta" }, er = {
	key: 0,
	class: "numeric"
}, tr = {
	key: 1,
	class: "media-card__dot"
}, nr = {
	key: 2,
	class: "media-card__cert"
}, rr = {
	key: 3,
	class: "media-card__dot"
}, ir = {
	key: 4,
	class: "numeric"
}, ar = {
	key: 0,
	class: "media-card__genres"
}, or = {
	key: 1,
	class: "media-card__actions"
}, sr = ["aria-label"], cr = ["aria-label", "aria-pressed"], lr = ["aria-label", "aria-pressed"], ur = ["aria-label"], dr = [
	"aria-label",
	"aria-expanded",
	"onClick"
], ei = ["aria-label"], ti = {
	key: 0,
	class: "media-card__caption"
}, ni = ["title"], ri = { class: "media-card__caption-sub numeric" }, Z = /*#__PURE__*/ w(/* @__PURE__ */ c({
	__name: "MediaCard",
	props: {
		item: {},
		to: {},
		quality: {},
		newWithinDays: { default: 30 },
		posterSrcset: {},
		posterSizes: {},
		fetchPriority: {},
		canMatch: {
			type: Boolean,
			default: !1
		},
		hideActions: {
			type: Boolean,
			default: !1
		},
		playOnly: {
			type: Boolean,
			default: !1
		},
		subtitle: { default: null },
		hideCaption: {
			type: Boolean,
			default: !1
		},
		lazy: {
			type: Boolean,
			default: !0
		}
	},
	emits: [
		"play",
		"watchlist",
		"info",
		"match",
		"mark-watched",
		"refresh",
		"choose-poster",
		"remove",
		"edit-metadata",
		"explore-data"
	],
	setup(c, { emit: te }) {
		let { imgSrc: ne, imgSrcset: re } = z(), b = c, C = te, w = ae(), j = ce(), M = k(), N = se(), P = null;
		function F() {
			return P ? P.setBaseUrl(N.value) : P = new ue({ baseUrl: N.value }), P;
		}
		let I = l(S, null), { t: L } = oe(), V = t(() => M.isFavorite(b.item.id)), H = t(() => M.likeLevel(b.item.id)), U = t(() => j.isAdmin), K = t(() => M.isWatched(b.item.id)), q = m(!1), J = m(!1), et = t(() => b.item.type === "series" || b.item.type === "season"), tt = t(() => (U.value, q.value ? G(b.item, {
			isAdmin: U.value,
			isWatched: K.value,
			isSeriesOrSeason: et.value,
			canChoosePoster: U.value
		}, L) : []));
		function nt(e) {
			let t = W, n = le();
			switch (e.key) {
				case t.markWatched:
				case t.markUnwatched:
					at();
					break;
				case t.addToPlaylist:
					J.value = !0;
					break;
				case t.download:
					n.info(L("itemActions.downloadPreparing")), F().getDownloadUrl(b.item.id).then(({ url: e }) => {
						let t = R(e);
						t ? (window.open(t, "_blank", "noopener"), n.success(L("itemActions.downloadStarted"))) : n.error(L("itemActions.downloadUnsafe"));
					}).catch((e) => {
						n.error(L("itemActions.downloadFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.missingEpisodes:
					n.info(L("itemActions.missingLoading")), F().getMissingEpisodes(b.item.id).then((e) => {
						let t = e.missing_episodes.length;
						t === 0 ? n.success(L("itemActions.noMissingEpisodes")) : n.warning(L("itemActions.missingEpisodesCount", { count: t }));
					}).catch((e) => {
						n.error(L("itemActions.missingEpisodesFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.shuffle:
					F().shufflePlay(b.item.id).then((e) => {
						let t = Array.isArray(e?.shuffled_ids) ? e.shuffled_ids[0] : void 0;
						t ? I?.hasRoute("player") ? I.push({
							name: "player",
							params: { id: t }
						}).catch(() => {}) : n.success(L("itemActions.shuffleQueued")) : n.info(L("itemActions.shuffleNothing"));
					}).catch((e) => {
						n.error(L("itemActions.shuffleFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.editMetadata:
					C("edit-metadata", b.item);
					break;
				case t.exploreData:
					C("explore-data", b.item);
					break;
				case t.matchMetadata:
					C("refresh", b.item);
					break;
				case t.editImages:
					C("choose-poster", b.item);
					break;
				case t.remove:
					C("remove", b.item);
					break;
				default: n.info(`${e.label} isn’t available yet.`);
			}
		}
		function rt(e) {
			M.setLike(b.item.id, e, N.value);
		}
		function it() {
			M.toggleFavorite(b.item.id, N.value), C("watchlist", b.item);
		}
		function at() {
			M.toggleWatched(b.item.id, N.value), C("mark-watched", b.item);
		}
		let Y = t(() => b.to ?? `/app/media/${b.item.id}`), { prefetch: ot } = B();
		function st() {
			ot(Y.value);
		}
		let X = m(!1), Z = m(!1), Q = typeof window < "u" && typeof window.matchMedia == "function" ? window.matchMedia("(hover: none)") : null, ii = m(Q?.matches ?? !1);
		function ai(e) {
			ii.value = e.matches;
		}
		f(() => {
			Q && (ii.value = Q.matches, Q.addEventListener?.("change", ai));
		}), ee(() => {
			Q?.removeEventListener?.("change", ai);
		});
		let oi = t(() => !b.hideActions && (X.value || Z.value || ii.value));
		function si() {
			X.value = !0, st();
		}
		function ci() {
			X.value = !1;
		}
		function li() {
			Z.value = !0, st();
		}
		function ui(e) {
			let t = e.relatedTarget, n = e.currentTarget;
			t && n && n.contains(t) || (Z.value = !1);
		}
		let di = m(!1), ea = m(null);
		function ta() {
			di.value = !0;
		}
		f(() => {
			ea.value?.complete && (di.value = !0);
		});
		let na = t(() => de(b.posterSrcset ?? b.item.poster_srcset, b.posterSizes)), ra = t(() => {
			let e = b.item.created_at;
			if (!e) return !1;
			let t = Date.parse(e);
			return !Number.isNaN(t) && Date.now() - t <= b.newWithinDays * 24 * 60 * 60 * 1e3;
		}), $ = t(() => {
			let e = w.resumePositionFor(b.item.id), t = b.item.runtime;
			return !e || !t || t <= 0 ? 0 : Math.min(1, Math.max(0, e / (t * 60)));
		}), ia = t(() => b.item.genres?.slice(0, 3) ?? []);
		return (t, l) => (p(), i("article", {
			class: "media-card",
			onPointerenter: si,
			onPointerleave: ci,
			onFocusin: li,
			onFocusout: ui
		}, [
			a("div", lt, [
				v(I) ? (p(), n(v(ie), {
					key: 0,
					to: Y.value,
					custom: ""
				}, {
					default: y(({ navigate: e }) => [a("a", {
						href: Y.value,
						class: "media-card__link",
						"aria-label": c.item.name,
						onClick: e
					}, [a("span", dt, _(c.item.name), 1)], 8, ut)]),
					_: 1
				}, 8, ["to"])) : (p(), i("a", {
					key: 1,
					href: Y.value,
					class: "media-card__link",
					"aria-label": c.item.name
				}, [a("span", tn, _(c.item.name), 1)], 8, en)),
				c.item.poster_url ? (p(), i("img", {
					key: 2,
					ref_key: "imgEl",
					ref: ea,
					class: u(["media-card__img", { "is-loaded": di.value }]),
					src: v(ne)(c.item.poster_url),
					srcset: v(re)(na.value.srcset),
					sizes: na.value.sizes,
					alt: c.item.name,
					loading: c.lazy ? "lazy" : void 0,
					decoding: "async",
					fetchpriority: c.fetchPriority,
					onLoad: ta
				}, null, 42, nn)) : (p(), i("div", rn, [s(T, { name: v(A)(c.item.type) }, null, 8, ["name"])])),
				a("div", an, [
					ra.value ? (p(), i("span", on, _(v(L)("media.new")), 1)) : r("", !0),
					g(t.$slots, "badges", { item: c.item }, void 0, !0),
					c.quality ? (p(), i("span", sn, _(c.quality), 1)) : r("", !0)
				]),
				$.value > 0 ? (p(), i("div", {
					key: 4,
					class: "media-card__progress",
					role: "progressbar",
					"aria-valuenow": Math.round($.value * 100),
					"aria-valuemin": "0",
					"aria-valuemax": "100",
					"aria-label": v(L)("itemActions.resumeProgress", { name: c.item.name })
				}, [a("i", { style: d({ width: `${$.value * 100}%` }) }, null, 4)], 8, cn)) : r("", !0),
				a("div", ln, [c.hideCaption ? r("", !0) : (p(), i(e, { key: 0 }, [
					a("h3", un, _(c.item.name), 1),
					a("div", dn, [
						c.item.year ? (p(), i("span", er, _(c.item.year), 1)) : r("", !0),
						c.item.year && (c.item.rating || c.item.runtime) ? (p(), i("span", tr)) : r("", !0),
						c.item.rating ? (p(), i("span", nr, _(c.item.rating), 1)) : r("", !0),
						c.item.rating && c.item.runtime ? (p(), i("span", rr)) : r("", !0),
						c.item.runtime ? (p(), i("span", ir, _(c.item.runtime) + "m", 1)) : r("", !0)
					]),
					ia.value.length ? (p(), i("div", ar, [(p(!0), i(e, null, h(ia.value, (e) => (p(), i("span", { key: e }, _(e), 1))), 128))])) : r("", !0)
				], 64)), oi.value ? (p(), i("div", or, [s(O, { text: v(L)("player.play") }, {
					default: y(() => [a("button", {
						type: "button",
						class: "media-card__iconbtn media-card__iconbtn--play",
						"aria-label": v(L)("player.play"),
						onClick: l[0] ||= x((e) => C("play", c.item), ["stop", "prevent"])
					}, [s(T, { name: "play" })], 8, sr)]),
					_: 1
				}, 8, ["text"]), c.playOnly ? r("", !0) : (p(), i(e, { key: 0 }, [
					s(E, {
						level: H.value,
						onCycle: rt,
						onClick: l[1] ||= x(() => {}, ["stop", "prevent"])
					}, null, 8, ["level"]),
					s(O, { text: V.value ? v(L)("itemActions.removeFavorite") : v(L)("itemActions.addFavorite") }, {
						default: y(() => [a("button", {
							type: "button",
							class: u(["media-card__iconbtn", { "is-active": V.value }]),
							"aria-label": V.value ? v(L)("itemActions.removeFavorite") : v(L)("itemActions.addFavorite"),
							"aria-pressed": V.value ? "true" : "false",
							onClick: x(it, ["stop", "prevent"])
						}, [s(T, { name: V.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, cr)]),
						_: 1
					}, 8, ["text"]),
					s(O, { text: K.value ? v(L)("itemActions.markUnwatchedAria") : v(L)("itemActions.markWatchedAria") }, {
						default: y(() => [a("button", {
							type: "button",
							class: u(["media-card__iconbtn media-card__iconbtn--watched", { "is-active": K.value }]),
							"aria-label": K.value ? v(L)("itemActions.markUnwatchedAria") : v(L)("itemActions.markWatchedAria"),
							"aria-pressed": K.value ? "true" : "false",
							onClick: x(at, ["stop", "prevent"])
						}, [s(T, { name: K.value ? "eye" : "eye-off" }, null, 8, ["name"])], 10, lr)]),
						_: 1
					}, 8, ["text"]),
					s(O, { text: v(L)("itemActions.moreInfo") }, {
						default: y(() => [a("button", {
							type: "button",
							class: "media-card__iconbtn",
							"aria-label": v(L)("itemActions.moreInfo"),
							onClick: l[2] ||= x((e) => C("info", c.item), ["stop", "prevent"])
						}, [s(T, { name: "info" })], 8, ur)]),
						_: 1
					}, 8, ["text"]),
					s(D, {
						open: q.value,
						"onUpdate:open": l[3] ||= (e) => q.value = e,
						items: tt.value,
						onSelect: nt
					}, {
						default: y(({ toggle: e }) => [s(O, { text: v(L)("itemActions.moreActions") }, {
							default: y(() => [a("button", {
								type: "button",
								class: "media-card__iconbtn",
								"aria-label": v(L)("itemActions.moreActions"),
								"aria-expanded": q.value ? "true" : "false",
								"aria-haspopup": "menu",
								onClick: x(e, ["stop", "prevent"])
							}, [s(T, { name: "more" })], 8, dr)]),
							_: 2
						}, 1032, ["text"])]),
						_: 1
					}, 8, ["open", "items"]),
					c.canMatch ? (p(), n(O, {
						key: 0,
						text: v(L)("itemActions.matchMetadata")
					}, {
						default: y(() => [a("button", {
							type: "button",
							class: "media-card__iconbtn",
							"aria-label": v(L)("itemActions.matchMetadata"),
							onClick: l[4] ||= x((e) => C("match", c.item), ["stop", "prevent"])
						}, [s(T, { name: "search" })], 8, ei)]),
						_: 1
					}, 8, ["text"])) : r("", !0),
					g(t.$slots, "actions", { item: c.item }, void 0, !0)
				], 64))])) : r("", !0)])
			]),
			c.hideCaption ? r("", !0) : (p(), i("div", ti, [a("div", {
				class: "media-card__caption-title",
				title: c.item.name
			}, _(c.item.name), 9, ni), a("div", ri, [c.subtitle == null ? (p(), i(e, { key: 1 }, [
				c.item.year ? (p(), i(e, { key: 0 }, [o(_(c.item.year), 1)], 64)) : r("", !0),
				c.item.year && c.item.runtime ? (p(), i(e, { key: 1 }, [o(" · ")], 64)) : r("", !0),
				c.item.runtime ? (p(), i(e, { key: 2 }, [o(_(c.item.runtime) + "m", 1)], 64)) : r("", !0)
			], 64)) : (p(), i(e, { key: 0 }, [o(_(c.subtitle), 1)], 64))])])),
			J.value ? (p(), n(ct, {
				key: 1,
				"model-value": !0,
				item: c.item,
				"onUpdate:modelValue": l[5] ||= (e) => J.value = !1
			}, null, 8, ["item"])) : r("", !0)
		], 32));
	}
}), [["__scopeId", "data-v-56c43473"]]);
export { G as a, W as i, ct as n, B as o, K as r, Z as t };

//# sourceMappingURL=MediaCard-3QbYGkoS.js.map