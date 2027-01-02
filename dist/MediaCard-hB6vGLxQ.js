import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as u, normalizeStyle as d, onBeforeUnmount as ee, onMounted as f, openBlock as p, ref as m, renderList as h, renderSlot as g, toDisplayString as _, unref as v, vModelText as te, watch as ne, withCtx as y, withDirectives as re, withKeys as b, withModifiers as x } from "vue";
import { RouterLink as ie, routerKey as S, useRouter as C } from "vue-router";
import { t as w } from "./Icon-CW9FfPUX.js";
import { t as T } from "./ThumbRating-Crb0U6-U.js";
import { t as E } from "./Menu-Dr7QxD2K.js";
import { t as D } from "./Tooltip-DxBvVj1S.js";
import { o as O } from "./usePlayerStore-CM0tpEVF.js";
import { t as ae } from "./useUserItemDataStore-wFzumJjy.js";
import { n as oe } from "./useMessages-DsjD9pAf.js";
import { n as se } from "./useApiBase-BXD5Hbq6.js";
import { r as ce } from "./useAuthStore-Be9TVDhE.js";
import { t as le } from "./useToastStore-C-q9iRWV.js";
import { t as k } from "./mediaTypeIcon-BQ9oPXR7.js";
import { t as A } from "./messages-Dtgd3x30.js";
import { t as ue } from "./Modal-DC1pWQ7U.js";
import { t as j } from "./Button-CvISsL1K.js";
import { t as M } from "./Combobox-C1gbTfqa.js";
import { t as N } from "./Spinner-BX5AdmOo.js";
import { t as P } from "./EmptyState-C6OX1yXY.js";
import { I as F, t as de } from "./client-56H697Xo.js";
import { t as I } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as L } from "./safeHref-DBJvnC9v.js";
import { t as R } from "./useImageSrc-CaP_4WBe.js";
// src/composables/usePrefetch.ts
function z() {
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
var B = "(max-width: 600px) 45vw, 200px";
function V(e) {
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
function H(e) {
	if (e == null) return;
	if (typeof e == "string") {
		let t = e.trim();
		return t.length ? t : void 0;
	}
	if (!Array.isArray(e)) return;
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		let e = V(r);
		e && !n.has(e) && (n.add(e), t.push(e));
	}
	return t.length ? t.join(", ") : void 0;
}
function et(e, t) {
	let n = H(e);
	if (!n) return {};
	let r = typeof t == "string" ? t.trim() : "";
	return r ? {
		srcset: n,
		sizes: r
	} : function(e) {
		return /(?:^|,)\s*\S+\s+\d+w(?=\s*(?:,|$))/.test(e);
	}(n) ? {
		srcset: n,
		sizes: B
	} : { srcset: n };
}
// src/components/mediaItemMenu.ts
var U = {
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
A.itemActions.addToPlaylist, A.itemActions.markWatched, A.itemActions.markUnwatched, A.itemActions.download, A.itemActions.missingEpisodes, A.player.shuffle, A.itemActions.matchMetadata, A.itemActions.editMetadata, A.itemActions.editImages, A.itemActions.exploreData, A.itemActions.remove;
function W(e, t, n) {
	let r = U, i = {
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
function G(e, t, n) {
	return n ? !0 : t === null || e === null ? !1 : e === t;
}
// src/components/PlaylistPickerModal.vue?vue&type=script&setup=true&lang.ts
var K = { class: "playlist-picker" }, q = {
	key: 0,
	class: "playlist-picker__target"
}, tt = ["aria-label"], nt = ["aria-checked", "tabindex"], rt = ["aria-checked", "tabindex"], it = {
	key: 1,
	class: "playlist-picker__panel"
}, at = {
	key: 1,
	class: "playlist-picker__error",
	role: "alert"
}, J = {
	key: 2,
	class: "playlist-picker__panel"
}, Y = {
	key: 0,
	class: "playlist-picker__error",
	role: "alert"
}, ot = {
	key: 1,
	class: "playlist-picker__field"
}, st = { class: "playlist-picker__label" }, X = ["placeholder"], ct = /*#__PURE__*/ I(/* @__PURE__ */ c({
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
			return G(e.created_by, g.user?.id ?? null, g.isAdmin);
		}
		let w = t(() => x?.hasRoute("playlists") === !0);
		function T() {
			return l.client ? l.client : new de({ baseUrl: ee.value });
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
		let k = m([]), A = m(!1), I = m(null), L = m(null), R = m(""), z = m(!1), B = t(() => typeof l.item?.library_id == "string" && l.item.library_id.trim() !== ""), V = t(() => k.value.map((e) => ({
			value: e.id,
			label: S(e) ? e.name : h("playlist.sharedReadOnly", { name: e.name }),
			disabled: !S(e)
		}))), H = t(() => z.value || !l.item ? !1 : E.value === "existing" ? L.value !== null : B.value && R.value.trim() !== "");
		ne(() => l.modelValue, (e) => {
			e && (E.value = "existing", L.value = null, R.value = "", et());
		}, { immediate: !0 });
		async function et() {
			A.value = !0, I.value = null;
			try {
				k.value = await T().getPlaylists(), L.value = k.value.find((e) => S(e))?.id ?? null;
			} catch (e) {
				I.value = F(e, h("playlist.loadListFailed"));
			} finally {
				A.value = !1;
			}
		}
		function U() {
			d("update:modelValue", !1);
		}
		async function W() {
			let e = l.item;
			if (e && !z.value) {
				z.value = !0;
				try {
					E.value === "existing" ? await ct(e, L.value) : await lt(e, R.value.trim());
				} finally {
					z.value = !1;
				}
			}
		}
		async function ct(e, t) {
			if (!t) return;
			let n = k.value.find((e) => e.id === t);
			if (n && S(n)) try {
				await T().addToPlaylist(t, e.id), f.success(h("playlist.addedTo", { name: n.name })), U();
			} catch (e) {
				f.error(h("playlist.addFailed"), { message: F(e) });
			}
		}
		async function lt(e, t) {
			if (!B.value || t === "") return;
			let n = T(), r;
			try {
				r = await n.createPlaylist(t, e.library_id);
			} catch (e) {
				f.error(h("playlist.createFailed"), { message: F(e) });
				return;
			}
			try {
				await n.addToPlaylist(r.id, e.id), f.success(h("playlist.addedTo", { name: r.name })), U();
			} catch (e) {
				let t = F(e);
				f.error(h("playlist.createdAddFailed"), {
					message: t,
					duration: 1e4,
					action: {
						label: h("playlist.deleteEmpty"),
						onClick: () => {
							n.deletePlaylist(r.id).then(() => f.success(h("playlist.emptyDeleted"))).catch((e) => f.error(h("playlist.emptyDeleteFailed"), { message: F(e) }));
						}
					}
				}), U();
			}
		}
		return (t, c) => (p(), n(ue, {
			"model-value": e.modelValue,
			title: v(h)("itemActions.addToPlaylist"),
			size: "sm",
			"onUpdate:modelValue": c[5] ||= (e) => d("update:modelValue", e),
			onClose: U
		}, {
			footer: y(() => [
				w.value ? (p(), n(v(ie), {
					key: 0,
					class: "playlist-picker__manage",
					to: { name: "playlists" },
					"data-testid": "picker-manage-playlists",
					onClick: c[4] ||= (e) => U()
				}, {
					default: y(() => [o(_(v(h)("playlist.manage")), 1)]),
					_: 1
				})) : r("", !0),
				s(j, {
					variant: "ghost",
					size: "sm",
					onClick: U
				}, {
					default: y(() => [o(_(v(h)("confirm.cancel")), 1)]),
					_: 1
				}),
				s(j, {
					variant: "solid",
					size: "sm",
					disabled: !H.value,
					loading: z.value,
					onClick: W
				}, {
					default: y(() => [o(_(v(h)("playlist.add")), 1)]),
					_: 1
				}, 8, ["disabled", "loading"])
			]),
			default: y(() => [a("div", K, [
				e.item ? (p(), i("p", q, _(e.item.name), 1)) : r("", !0),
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
				}, _(v(h)("playlist.existingTab")), 11, nt), a("button", {
					ref_key: "newOptionEl",
					ref: O,
					type: "button",
					role: "radio",
					class: u(["playlist-picker__tab", { "playlist-picker__tab--active": E.value === "new" }]),
					"aria-checked": E.value === "new",
					tabindex: E.value === "new" ? 0 : -1,
					onClick: c[1] ||= (e) => E.value = "new"
				}, _(v(h)("playlist.newTab")), 11, rt)], 40, tt),
				E.value === "existing" ? (p(), i("div", it, [A.value ? (p(), n(N, {
					key: 0,
					label: v(h)("playlist.loadingPlaylists")
				}, null, 8, ["label"])) : I.value ? (p(), i("p", at, _(I.value), 1)) : k.value.length === 0 ? (p(), n(P, {
					key: 2,
					icon: "list",
					title: v(h)("playlist.noPlaylistsTitle"),
					description: v(h)("playlist.noPlaylistsHint")
				}, null, 8, ["title", "description"])) : (p(), n(M, {
					key: 3,
					modelValue: L.value,
					"onUpdate:modelValue": c[2] ||= (e) => L.value = e,
					options: V.value,
					label: v(h)("playlist.selectLabel"),
					placeholder: v(h)("playlist.selectPlaceholder")
				}, null, 8, [
					"modelValue",
					"options",
					"label",
					"placeholder"
				]))])) : (p(), i("div", J, [B.value ? (p(), i("label", ot, [a("span", st, _(v(h)("playlist.nameLabel")), 1), re(a("input", {
					"onUpdate:modelValue": c[3] ||= (e) => R.value = e,
					type: "text",
					class: "playlist-picker__input",
					placeholder: v(h)("playlist.namePlaceholder"),
					autocomplete: "off",
					onKeyup: b(W, ["enter"])
				}, null, 40, X), [[te, R.value]])])) : (p(), i("p", Y, _(v(h)("playlist.noLibraryId")), 1))]))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-b0bcd6ae"]]), lt = { class: "media-card__poster" }, ut = [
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
}, ni = ["title"], ri = { class: "media-card__caption-sub numeric" }, Z = "(hover: none)", Q = null, $ = null;
function ii() {
	if (typeof window > "u" || typeof window.matchMedia != "function") return null;
	if (Q && $ === window.matchMedia) return Q;
	let e = window.matchMedia(Z), t = /* @__PURE__ */ new Set();
	return Q = {
		mql: e,
		sinks: t,
		armed: !1,
		onChange: (e) => {
			for (let n of t) n(e.matches);
		}
	}, $ = window.matchMedia, Q;
}
// src/components/MediaCard.vue
var ai = /*#__PURE__*/ I(/* @__PURE__ */ c({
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
		let { imgSrc: ne, imgSrcset: re } = R(), b = c, C = te, A = O(), ue = ce(), j = ae(), M = se(), N = null;
		function P() {
			return N ? N.setBaseUrl(M.value) : N = new de({ baseUrl: M.value }), N;
		}
		let F = l(S, null), { t: I } = oe(), B = t(() => j.isFavorite(b.item.id)), V = t(() => j.likeLevel(b.item.id)), H = t(() => ue.isAdmin), G = t(() => j.isWatched(b.item.id)), K = m(!1), q = m(!1), tt = t(() => b.item.type === "series" || b.item.type === "season"), nt = t(() => (H.value, K.value ? W(b.item, {
			isAdmin: H.value,
			isWatched: G.value,
			isSeriesOrSeason: tt.value,
			canChoosePoster: H.value
		}, I) : []));
		function rt(e) {
			let t = U, n = le();
			switch (e.key) {
				case t.markWatched:
				case t.markUnwatched:
					J();
					break;
				case t.addToPlaylist:
					q.value = !0;
					break;
				case t.download:
					n.info(I("itemActions.downloadPreparing")), P().getDownloadUrl(b.item.id).then(({ url: e }) => {
						let t = L(e);
						t ? (window.open(t, "_blank", "noopener"), n.success(I("itemActions.downloadStarted"))) : n.error(I("itemActions.downloadUnsafe"));
					}).catch((e) => {
						n.error(I("itemActions.downloadFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.missingEpisodes:
					n.info(I("itemActions.missingLoading")), P().getMissingEpisodes(b.item.id).then((e) => {
						let t = e.missing_episodes.length;
						t === 0 ? n.success(I("itemActions.noMissingEpisodes")) : n.warning(I("itemActions.missingEpisodesCount", { count: t }));
					}).catch((e) => {
						n.error(I("itemActions.missingEpisodesFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.shuffle:
					P().shufflePlay(b.item.id).then((e) => {
						let t = Array.isArray(e?.shuffled_ids) ? e.shuffled_ids[0] : void 0;
						t ? F?.hasRoute("player") ? F.push({
							name: "player",
							params: { id: t }
						}).catch(() => {}) : n.success(I("itemActions.shuffleQueued")) : n.info(I("itemActions.shuffleNothing"));
					}).catch((e) => {
						n.error(I("itemActions.shuffleFailed"), { message: e instanceof Error ? e.message : String(e) });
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
		function it(e) {
			j.setLike(b.item.id, e, M.value);
		}
		function at() {
			j.toggleFavorite(b.item.id, M.value), C("watchlist", b.item);
		}
		function J() {
			j.toggleWatched(b.item.id, M.value), C("mark-watched", b.item);
		}
		let Y = t(() => b.to ?? `/app/media/${b.item.id}`), { prefetch: ot } = z();
		function st() {
			ot(Y.value);
		}
		let X = m(!1), Z = m(!1), Q = m(ii()?.mql.matches ?? !1), $ = null;
		f(() => {
			$ = function(e) {
				let t = ii();
				return t ? (t.sinks.add(e), e(t.mql.matches), t.armed ||= (t.mql.addEventListener?.("change", t.onChange), !0), () => {
					t.sinks.delete(e), t.sinks.size === 0 && t.armed && (t.mql.removeEventListener?.("change", t.onChange), t.armed = !1);
				}) : () => {};
			}((e) => {
				Q.value = e;
			});
		}), ee(() => {
			$?.(), $ = null;
		});
		let ai = t(() => !b.hideActions && (X.value || Z.value || Q.value));
		function oi() {
			X.value = !0, st();
		}
		function si() {
			X.value = !1;
		}
		function ci() {
			Z.value = !0, st();
		}
		function li(e) {
			let t = e.relatedTarget, n = e.currentTarget;
			t && n && n.contains(t) || (Z.value = !1);
		}
		let ui = m(!1), di = m(null);
		function ea() {
			ui.value = !0;
		}
		f(() => {
			di.value?.complete && (ui.value = !0);
		});
		let ta = t(() => et(b.posterSrcset ?? b.item.poster_srcset, b.posterSizes)), na = t(() => {
			let e = b.item.created_at;
			if (!e) return !1;
			let t = Date.parse(e);
			return !Number.isNaN(t) && Date.now() - t <= b.newWithinDays * 24 * 60 * 60 * 1e3;
		}), ra = t(() => {
			let e = A.resumePositionFor(b.item.id), t = b.item.runtime;
			return !e || !t || t <= 0 ? 0 : Math.min(1, Math.max(0, e / (t * 60)));
		}), ia = t(() => b.item.genres?.slice(0, 3) ?? []);
		return (t, l) => (p(), i("article", {
			class: "media-card",
			onPointerenter: oi,
			onPointerleave: si,
			onFocusin: ci,
			onFocusout: li
		}, [
			a("div", lt, [
				v(F) ? (p(), n(v(ie), {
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
					ref: di,
					class: u(["media-card__img", { "is-loaded": ui.value }]),
					src: v(ne)(c.item.poster_url),
					srcset: v(re)(ta.value.srcset),
					sizes: ta.value.sizes,
					alt: c.item.name,
					loading: c.lazy ? "lazy" : void 0,
					decoding: "async",
					fetchpriority: c.fetchPriority,
					onLoad: ea
				}, null, 42, nn)) : (p(), i("div", rn, [s(w, { name: v(k)(c.item.type) }, null, 8, ["name"])])),
				a("div", an, [
					na.value ? (p(), i("span", on, _(v(I)("media.new")), 1)) : r("", !0),
					g(t.$slots, "badges", { item: c.item }, void 0, !0),
					c.quality ? (p(), i("span", sn, _(c.quality), 1)) : r("", !0)
				]),
				ra.value > 0 ? (p(), i("div", {
					key: 4,
					class: "media-card__progress",
					role: "progressbar",
					"aria-valuenow": Math.round(ra.value * 100),
					"aria-valuemin": "0",
					"aria-valuemax": "100",
					"aria-label": v(I)("itemActions.resumeProgress", { name: c.item.name })
				}, [a("i", { style: d({ width: `${ra.value * 100}%` }) }, null, 4)], 8, cn)) : r("", !0),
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
				], 64)), ai.value ? (p(), i("div", or, [s(D, { text: v(I)("player.play") }, {
					default: y(() => [a("button", {
						type: "button",
						class: "media-card__iconbtn media-card__iconbtn--play",
						"aria-label": v(I)("player.play"),
						onClick: l[0] ||= x((e) => C("play", c.item), ["stop", "prevent"])
					}, [s(w, { name: "play" })], 8, sr)]),
					_: 1
				}, 8, ["text"]), c.playOnly ? r("", !0) : (p(), i(e, { key: 0 }, [
					s(T, {
						level: V.value,
						onCycle: it,
						onClick: l[1] ||= x(() => {}, ["stop", "prevent"])
					}, null, 8, ["level"]),
					s(D, { text: B.value ? v(I)("itemActions.removeFavorite") : v(I)("itemActions.addFavorite") }, {
						default: y(() => [a("button", {
							type: "button",
							class: u(["media-card__iconbtn", { "is-active": B.value }]),
							"aria-label": B.value ? v(I)("itemActions.removeFavorite") : v(I)("itemActions.addFavorite"),
							"aria-pressed": B.value ? "true" : "false",
							onClick: x(at, ["stop", "prevent"])
						}, [s(w, { name: B.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, cr)]),
						_: 1
					}, 8, ["text"]),
					s(D, { text: G.value ? v(I)("itemActions.markUnwatchedAria") : v(I)("itemActions.markWatchedAria") }, {
						default: y(() => [a("button", {
							type: "button",
							class: u(["media-card__iconbtn media-card__iconbtn--watched", { "is-active": G.value }]),
							"aria-label": G.value ? v(I)("itemActions.markUnwatchedAria") : v(I)("itemActions.markWatchedAria"),
							"aria-pressed": G.value ? "true" : "false",
							onClick: x(J, ["stop", "prevent"])
						}, [s(w, { name: G.value ? "eye" : "eye-off" }, null, 8, ["name"])], 10, lr)]),
						_: 1
					}, 8, ["text"]),
					s(D, { text: v(I)("itemActions.moreInfo") }, {
						default: y(() => [a("button", {
							type: "button",
							class: "media-card__iconbtn",
							"aria-label": v(I)("itemActions.moreInfo"),
							onClick: l[2] ||= x((e) => C("info", c.item), ["stop", "prevent"])
						}, [s(w, { name: "info" })], 8, ur)]),
						_: 1
					}, 8, ["text"]),
					s(E, {
						open: K.value,
						"onUpdate:open": l[3] ||= (e) => K.value = e,
						items: nt.value,
						onSelect: rt
					}, {
						default: y(({ toggle: e }) => [s(D, { text: v(I)("itemActions.moreActions") }, {
							default: y(() => [a("button", {
								type: "button",
								class: "media-card__iconbtn",
								"aria-label": v(I)("itemActions.moreActions"),
								"aria-expanded": K.value ? "true" : "false",
								"aria-haspopup": "menu",
								onClick: x(e, ["stop", "prevent"])
							}, [s(w, { name: "more" })], 8, dr)]),
							_: 2
						}, 1032, ["text"])]),
						_: 1
					}, 8, ["open", "items"]),
					c.canMatch ? (p(), n(D, {
						key: 0,
						text: v(I)("itemActions.matchMetadata")
					}, {
						default: y(() => [a("button", {
							type: "button",
							class: "media-card__iconbtn",
							"aria-label": v(I)("itemActions.matchMetadata"),
							onClick: l[4] ||= x((e) => C("match", c.item), ["stop", "prevent"])
						}, [s(w, { name: "search" })], 8, ei)]),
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
			q.value ? (p(), n(ct, {
				key: 1,
				"model-value": !0,
				item: c.item,
				"onUpdate:modelValue": l[5] ||= (e) => q.value = !1
			}, null, 8, ["item"])) : r("", !0)
		], 32));
	}
}), [["__scopeId", "data-v-d7112ea0"]]);
export { W as a, U as i, ct as n, z as o, G as r, ai as t };

//# sourceMappingURL=MediaCard-hB6vGLxQ.js.map