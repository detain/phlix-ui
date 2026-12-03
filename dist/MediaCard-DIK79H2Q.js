import { d as e, f as t, t as n } from "./messages-Ca6dwCDv.js";
import { n as r, t as i } from "./ThumbRating-DvS2-ZxU.js";
import { t as a } from "./Menu-wFK1xc2t.js";
import { t as o } from "./Tooltip-Brp6FeSf.js";
import { a as s } from "./usePlayerStore-D92xJDuV.js";
import { n as ee } from "./useMessages-ToYaSjFX.js";
import { n as te } from "./useApiBase-DXTBY90j.js";
import { t as ne } from "./useAuthStore-BxKdfBaV.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { t as ie } from "./mediaTypeIcon-CNNqtg-w.js";
import { t as ae } from "./Modal-DLTjSKBY.js";
import { t as c } from "./Button-Cw7aBDq5.js";
import { t as l } from "./Combobox-CjBJ689f.js";
import { t as u } from "./Spinner-Ddx9twB8.js";
import { t as oe } from "./EmptyState-Cz57Fqfn.js";
import { F as d, t as se } from "./client-BWfrGOLT.js";
import { t as f } from "./safeHref-Be5nFpx7.js";
import { t as ce } from "./useImageSrc-CSM61b-l.js";
import { Fragment as p, computed as m, createBlock as h, createCommentVNode as g, createElementBlock as _, createElementVNode as v, createTextVNode as y, createVNode as b, defineComponent as x, inject as S, normalizeClass as C, normalizeStyle as le, onBeforeUnmount as ue, onMounted as w, openBlock as T, ref as E, renderList as D, renderSlot as O, toDisplayString as k, unref as A, vModelText as j, watch as M, withCtx as N, withDirectives as P, withKeys as F, withModifiers as I } from "vue";
import { RouterLink as de, routerKey as L, useRouter as R } from "vue-router";
// src/composables/usePrefetch.ts
function z() {
	let e = S(L, null), t = /* @__PURE__ */ new WeakSet();
	function n(n) {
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
	}
	return { prefetch: n };
}
// src/components/media-poster.ts
var B = "(max-width: 600px) 45vw, 200px";
function V(e) {
	return /(?:^|,)\s*\S+\s+\d+w(?=\s*(?:,|$))/.test(e);
}
function H(e) {
	return Number(e.toFixed(3)).toString();
}
function U(e) {
	if (e == null) return;
	if (typeof e == "string") {
		let t = e.trim();
		return t.length ? t : void 0;
	}
	let t = typeof e.url == "string" ? e.url.trim() : "";
	if (t) return typeof e.width == "number" && Number.isFinite(e.width) && e.width > 0 ? `${t} ${Math.round(e.width)}w` : typeof e.density == "number" && Number.isFinite(e.density) && e.density > 0 ? `${t} ${H(e.density)}x` : t;
}
function W(e) {
	if (e == null) return;
	if (typeof e == "string") {
		let t = e.trim();
		return t.length ? t : void 0;
	}
	if (!Array.isArray(e)) return;
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		let e = U(r);
		e && !n.has(e) && (n.add(e), t.push(e));
	}
	return t.length ? t.join(", ") : void 0;
}
function G(e, t) {
	let n = W(e);
	if (!n) return {};
	let r = typeof t == "string" ? t.trim() : "";
	return r ? {
		srcset: n,
		sizes: r
	} : V(n) ? {
		srcset: n,
		sizes: B
	} : { srcset: n };
}
// src/components/mediaItemMenu.ts
var K = {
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
n.itemActions.addToPlaylist, n.itemActions.markWatched, n.itemActions.markUnwatched, n.itemActions.download, n.itemActions.missingEpisodes, n.player.shuffle, n.itemActions.matchMetadata, n.itemActions.editMetadata, n.itemActions.editImages, n.itemActions.exploreData, n.itemActions.remove;
function fe(e, t, n) {
	let r = K, i = {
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
function q(e, t, n) {
	return n ? !0 : t === null || e === null ? !1 : e === t;
}
// src/components/PlaylistPickerModal.vue?vue&type=script&setup=true&lang.ts
var pe = { class: "playlist-picker" }, me = {
	key: 0,
	class: "playlist-picker__target"
}, he = ["aria-label"], ge = ["aria-checked", "tabindex"], _e = ["aria-checked", "tabindex"], ve = {
	key: 1,
	class: "playlist-picker__panel"
}, J = {
	key: 1,
	class: "playlist-picker__error",
	role: "alert"
}, ye = {
	key: 2,
	class: "playlist-picker__panel"
}, be = {
	key: 0,
	class: "playlist-picker__error",
	role: "alert"
}, Y = {
	key: 1,
	class: "playlist-picker__field"
}, X = { class: "playlist-picker__label" }, Z = ["placeholder"], xe = /*#__PURE__*/ t(/* @__PURE__ */ x({
	__name: "PlaylistPickerModal",
	props: {
		modelValue: { type: Boolean },
		item: {},
		client: {}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = te(), a = re(), { t: o } = ee(), s = ne(), ie = R();
		function f(e) {
			return q(e.created_by, s.user?.id ?? null, s.isAdmin);
		}
		let ce = m(() => ie?.hasRoute("playlists") === !0);
		function p() {
			return n.client ? n.client : new se({ baseUrl: i.value });
		}
		let x = E("existing"), S = E(null), le = E(null);
		function ue(e) {
			switch (e.key) {
				case "ArrowLeft":
				case "ArrowUp":
					e.preventDefault(), x.value = "existing", S.value?.focus();
					break;
				case "ArrowRight":
				case "ArrowDown": e.preventDefault(), x.value = "new", le.value?.focus();
			}
		}
		let w = E([]), D = E(!1), O = E(null), I = E(null), L = E(""), z = E(!1), B = m(() => typeof n.item?.library_id == "string" && n.item.library_id.trim() !== ""), V = m(() => w.value.map((e) => ({
			value: e.id,
			label: f(e) ? e.name : o("playlist.sharedReadOnly", { name: e.name }),
			disabled: !f(e)
		}))), H = m(() => z.value || !n.item ? !1 : x.value === "existing" ? I.value !== null : B.value && L.value.trim() !== "");
		M(() => n.modelValue, (e) => {
			e && (x.value = "existing", I.value = null, L.value = "", U());
		}, { immediate: !0 });
		async function U() {
			D.value = !0, O.value = null;
			try {
				w.value = await p().getPlaylists(), I.value = w.value.find((e) => f(e))?.id ?? null;
			} catch (e) {
				O.value = d(e, o("playlist.loadListFailed"));
			} finally {
				D.value = !1;
			}
		}
		function W() {
			r("update:modelValue", !1);
		}
		async function G() {
			let e = n.item;
			if (e && !z.value) {
				z.value = !0;
				try {
					x.value === "existing" ? await K(e, I.value) : await fe(e, L.value.trim());
				} finally {
					z.value = !1;
				}
			}
		}
		async function K(e, t) {
			if (!t) return;
			let n = w.value.find((e) => e.id === t);
			if (n && f(n)) try {
				await p().addToPlaylist(t, e.id), a.success(o("playlist.addedTo", { name: n.name })), W();
			} catch (e) {
				a.error(o("playlist.addFailed"), { message: d(e) });
			}
		}
		async function fe(e, t) {
			if (!B.value || t === "") return;
			let n = p(), r;
			try {
				r = await n.createPlaylist(t, e.library_id);
			} catch (e) {
				a.error(o("playlist.createFailed"), { message: d(e) });
				return;
			}
			try {
				await n.addToPlaylist(r.id, e.id), a.success(o("playlist.addedTo", { name: r.name })), W();
			} catch (e) {
				let t = d(e);
				a.error(o("playlist.createdAddFailed"), {
					message: t,
					duration: 1e4,
					action: {
						label: o("playlist.deleteEmpty"),
						onClick: () => {
							n.deletePlaylist(r.id).then(() => a.success(o("playlist.emptyDeleted"))).catch((e) => a.error(o("playlist.emptyDeleteFailed"), { message: d(e) }));
						}
					}
				}), W();
			}
		}
		return (t, n) => (T(), h(ae, {
			"model-value": e.modelValue,
			title: A(o)("itemActions.addToPlaylist"),
			size: "sm",
			"onUpdate:modelValue": n[5] ||= (e) => r("update:modelValue", e),
			onClose: W
		}, {
			footer: N(() => [
				ce.value ? (T(), h(A(de), {
					key: 0,
					class: "playlist-picker__manage",
					to: { name: "playlists" },
					"data-testid": "picker-manage-playlists",
					onClick: n[4] ||= (e) => W()
				}, {
					default: N(() => [y(k(A(o)("playlist.manage")), 1)]),
					_: 1
				})) : g("", !0),
				b(c, {
					variant: "ghost",
					size: "sm",
					onClick: W
				}, {
					default: N(() => [y(k(A(o)("confirm.cancel")), 1)]),
					_: 1
				}),
				b(c, {
					variant: "solid",
					size: "sm",
					disabled: !H.value,
					loading: z.value,
					onClick: G
				}, {
					default: N(() => [y(k(A(o)("playlist.add")), 1)]),
					_: 1
				}, 8, ["disabled", "loading"])
			]),
			default: N(() => [v("div", pe, [
				e.item ? (T(), _("p", me, k(e.item.name), 1)) : g("", !0),
				v("div", {
					class: "playlist-picker__tabs",
					role: "radiogroup",
					"aria-label": A(o)("playlist.pickerChoice"),
					onKeydown: ue
				}, [v("button", {
					ref_key: "existingOptionEl",
					ref: S,
					type: "button",
					role: "radio",
					class: C(["playlist-picker__tab", { "playlist-picker__tab--active": x.value === "existing" }]),
					"aria-checked": x.value === "existing",
					tabindex: x.value === "existing" ? 0 : -1,
					onClick: n[0] ||= (e) => x.value = "existing"
				}, k(A(o)("playlist.existingTab")), 11, ge), v("button", {
					ref_key: "newOptionEl",
					ref: le,
					type: "button",
					role: "radio",
					class: C(["playlist-picker__tab", { "playlist-picker__tab--active": x.value === "new" }]),
					"aria-checked": x.value === "new",
					tabindex: x.value === "new" ? 0 : -1,
					onClick: n[1] ||= (e) => x.value = "new"
				}, k(A(o)("playlist.newTab")), 11, _e)], 40, he),
				x.value === "existing" ? (T(), _("div", ve, [D.value ? (T(), h(u, {
					key: 0,
					label: A(o)("playlist.loadingPlaylists")
				}, null, 8, ["label"])) : O.value ? (T(), _("p", J, k(O.value), 1)) : w.value.length === 0 ? (T(), h(oe, {
					key: 2,
					icon: "list",
					title: A(o)("playlist.noPlaylistsTitle"),
					description: A(o)("playlist.noPlaylistsHint")
				}, null, 8, ["title", "description"])) : (T(), h(l, {
					key: 3,
					modelValue: I.value,
					"onUpdate:modelValue": n[2] ||= (e) => I.value = e,
					options: V.value,
					label: A(o)("playlist.selectLabel"),
					placeholder: A(o)("playlist.selectPlaceholder")
				}, null, 8, [
					"modelValue",
					"options",
					"label",
					"placeholder"
				]))])) : (T(), _("div", ye, [B.value ? (T(), _("label", Y, [v("span", X, k(A(o)("playlist.nameLabel")), 1), P(v("input", {
					"onUpdate:modelValue": n[3] ||= (e) => L.value = e,
					type: "text",
					class: "playlist-picker__input",
					placeholder: A(o)("playlist.namePlaceholder"),
					autocomplete: "off",
					onKeyup: F(G, ["enter"])
				}, null, 40, Z), [[j, L.value]])])) : (T(), _("p", be, k(A(o)("playlist.noLibraryId")), 1))]))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-b6f8e679"]]), Se = { class: "media-card__poster" }, Ce = [
	"href",
	"aria-label",
	"onClick"
], we = { class: "visually-hidden" }, Te = ["href", "aria-label"], Ee = { class: "visually-hidden" }, De = [
	"src",
	"srcset",
	"sizes",
	"alt",
	"loading",
	"fetchpriority"
], Oe = {
	key: 3,
	class: "media-card__fallback",
	"aria-hidden": "true"
}, ke = { class: "media-card__badges" }, Ae = {
	key: 0,
	class: "media-card__badge media-card__badge--new"
}, je = {
	key: 1,
	class: "media-card__badge media-card__badge--quality"
}, Me = ["aria-valuenow", "aria-label"], Ne = { class: "media-card__overlay" }, Pe = { class: "media-card__title" }, Fe = { class: "media-card__meta" }, Ie = {
	key: 0,
	class: "numeric"
}, Le = {
	key: 1,
	class: "media-card__dot"
}, Re = {
	key: 2,
	class: "media-card__cert"
}, ze = {
	key: 3,
	class: "media-card__dot"
}, Be = {
	key: 4,
	class: "numeric"
}, Ve = {
	key: 0,
	class: "media-card__genres"
}, He = {
	key: 1,
	class: "media-card__actions"
}, Ue = ["aria-label"], We = ["aria-label", "aria-pressed"], Ge = ["aria-label", "aria-pressed"], Ke = ["aria-label"], qe = [
	"aria-label",
	"aria-expanded",
	"onClick"
], Je = ["aria-label"], Ye = {
	key: 0,
	class: "media-card__caption"
}, Xe = ["title"], Ze = { class: "media-card__caption-sub numeric" }, Q = /*#__PURE__*/ t(/* @__PURE__ */ x({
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
	setup(t, { emit: n }) {
		let { imgSrc: ae, imgSrcset: c } = ce(), l = t, u = n, oe = s(), d = ne(), x = r(), j = te(), M = null;
		function P() {
			return M ? M.setBaseUrl(j.value) : M = new se({ baseUrl: j.value }), M;
		}
		let F = S(L, null), { t: R } = ee(), B = m(() => x.isFavorite(l.item.id)), V = m(() => x.likeLevel(l.item.id)), H = m(() => d.isAdmin), U = m(() => x.isWatched(l.item.id)), W = E(!1), q = E(!1), pe = m(() => l.item.type === "series" || l.item.type === "season"), me = m(() => (H.value, W.value ? fe(l.item, {
			isAdmin: H.value,
			isWatched: U.value,
			isSeriesOrSeason: pe.value,
			canChoosePoster: H.value
		}, R) : []));
		function he(e) {
			let t = K, n = re();
			switch (e.key) {
				case t.markWatched:
				case t.markUnwatched:
					ve();
					break;
				case t.addToPlaylist:
					q.value = !0;
					break;
				case t.download:
					n.info(R("itemActions.downloadPreparing")), P().getDownloadUrl(l.item.id).then(({ url: e }) => {
						let t = f(e);
						t ? (window.open(t, "_blank", "noopener"), n.success(R("itemActions.downloadStarted"))) : n.error(R("itemActions.downloadUnsafe"));
					}).catch((e) => {
						n.error(R("itemActions.downloadFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.missingEpisodes:
					n.info(R("itemActions.missingLoading")), P().getMissingEpisodes(l.item.id).then((e) => {
						let t = e.missing_episodes.length;
						t === 0 ? n.success(R("itemActions.noMissingEpisodes")) : n.warning(R("itemActions.missingEpisodesCount", { count: t }));
					}).catch((e) => {
						n.error(R("itemActions.missingEpisodesFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.shuffle:
					P().shufflePlay(l.item.id).then((e) => {
						let t = Array.isArray(e?.shuffled_ids) ? e.shuffled_ids[0] : void 0;
						t ? F?.hasRoute("player") ? F.push({
							name: "player",
							params: { id: t }
						}).catch(() => {}) : n.success(R("itemActions.shuffleQueued")) : n.info(R("itemActions.shuffleNothing"));
					}).catch((e) => {
						n.error(R("itemActions.shuffleFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.editMetadata:
					u("edit-metadata", l.item);
					break;
				case t.exploreData:
					u("explore-data", l.item);
					break;
				case t.matchMetadata:
					u("refresh", l.item);
					break;
				case t.editImages:
					u("choose-poster", l.item);
					break;
				case t.remove:
					u("remove", l.item);
					break;
				default: n.info(`${e.label} isn’t available yet.`);
			}
		}
		function ge(e) {
			x.setLike(l.item.id, e, j.value);
		}
		function _e() {
			x.toggleFavorite(l.item.id, j.value), u("watchlist", l.item);
		}
		function ve() {
			x.toggleWatched(l.item.id, j.value), u("mark-watched", l.item);
		}
		let J = m(() => l.to ?? `/app/media/${l.item.id}`), { prefetch: ye } = z();
		function be() {
			ye(J.value);
		}
		let Y = E(!1), X = E(!1), Z = typeof window < "u" && typeof window.matchMedia == "function" ? window.matchMedia("(hover: none)") : null, Q = E(Z?.matches ?? !1);
		function Qe(e) {
			Q.value = e.matches;
		}
		w(() => {
			Z && (Q.value = Z.matches, Z.addEventListener?.("change", Qe));
		}), ue(() => {
			Z?.removeEventListener?.("change", Qe);
		});
		let $e = m(() => !l.hideActions && (Y.value || X.value || Q.value));
		function et() {
			Y.value = !0, be();
		}
		function tt() {
			Y.value = !1;
		}
		function nt() {
			X.value = !0, be();
		}
		function rt(e) {
			let t = e.relatedTarget, n = e.currentTarget;
			t && n && n.contains(t) || (X.value = !1);
		}
		let it = E(!1), at = E(null);
		function ot() {
			it.value = !0;
		}
		w(() => {
			at.value?.complete && (it.value = !0);
		});
		let st = m(() => G(l.posterSrcset ?? l.item.poster_srcset, l.posterSizes)), ct = m(() => {
			let e = l.item.created_at;
			if (!e) return !1;
			let t = Date.parse(e);
			return !Number.isNaN(t) && Date.now() - t <= l.newWithinDays * 24 * 60 * 60 * 1e3;
		}), $ = m(() => {
			let e = oe.resumePositionFor(l.item.id), t = l.item.runtime;
			return !e || !t || t <= 0 ? 0 : Math.min(1, Math.max(0, e / (t * 60)));
		}), lt = m(() => l.item.genres?.slice(0, 3) ?? []);
		return (n, r) => (T(), _("article", {
			class: "media-card",
			onPointerenter: et,
			onPointerleave: tt,
			onFocusin: nt,
			onFocusout: rt
		}, [
			v("div", Se, [
				A(F) ? (T(), h(A(de), {
					key: 0,
					to: J.value,
					custom: ""
				}, {
					default: N(({ navigate: e }) => [v("a", {
						href: J.value,
						class: "media-card__link",
						"aria-label": t.item.name,
						onClick: e
					}, [v("span", we, k(t.item.name), 1)], 8, Ce)]),
					_: 1
				}, 8, ["to"])) : (T(), _("a", {
					key: 1,
					href: J.value,
					class: "media-card__link",
					"aria-label": t.item.name
				}, [v("span", Ee, k(t.item.name), 1)], 8, Te)),
				t.item.poster_url ? (T(), _("img", {
					key: 2,
					ref_key: "imgEl",
					ref: at,
					class: C(["media-card__img", { "is-loaded": it.value }]),
					src: A(ae)(t.item.poster_url),
					srcset: A(c)(st.value.srcset),
					sizes: st.value.sizes,
					alt: t.item.name,
					loading: t.lazy ? "lazy" : void 0,
					decoding: "async",
					fetchpriority: t.fetchPriority,
					onLoad: ot
				}, null, 42, De)) : (T(), _("div", Oe, [b(e, { name: A(ie)(t.item.type) }, null, 8, ["name"])])),
				v("div", ke, [
					ct.value ? (T(), _("span", Ae, k(A(R)("media.new")), 1)) : g("", !0),
					O(n.$slots, "badges", { item: t.item }, void 0, !0),
					t.quality ? (T(), _("span", je, k(t.quality), 1)) : g("", !0)
				]),
				$.value > 0 ? (T(), _("div", {
					key: 4,
					class: "media-card__progress",
					role: "progressbar",
					"aria-valuenow": Math.round($.value * 100),
					"aria-valuemin": "0",
					"aria-valuemax": "100",
					"aria-label": A(R)("itemActions.resumeProgress", { name: t.item.name })
				}, [v("i", { style: le({ width: `${$.value * 100}%` }) }, null, 4)], 8, Me)) : g("", !0),
				v("div", Ne, [t.hideCaption ? g("", !0) : (T(), _(p, { key: 0 }, [
					v("h3", Pe, k(t.item.name), 1),
					v("div", Fe, [
						t.item.year ? (T(), _("span", Ie, k(t.item.year), 1)) : g("", !0),
						t.item.year && (t.item.rating || t.item.runtime) ? (T(), _("span", Le)) : g("", !0),
						t.item.rating ? (T(), _("span", Re, k(t.item.rating), 1)) : g("", !0),
						t.item.rating && t.item.runtime ? (T(), _("span", ze)) : g("", !0),
						t.item.runtime ? (T(), _("span", Be, k(t.item.runtime) + "m", 1)) : g("", !0)
					]),
					lt.value.length ? (T(), _("div", Ve, [(T(!0), _(p, null, D(lt.value, (e) => (T(), _("span", { key: e }, k(e), 1))), 128))])) : g("", !0)
				], 64)), $e.value ? (T(), _("div", He, [b(o, { text: A(R)("player.play") }, {
					default: N(() => [v("button", {
						type: "button",
						class: "media-card__iconbtn media-card__iconbtn--play",
						"aria-label": A(R)("player.play"),
						onClick: r[0] ||= I((e) => u("play", t.item), ["stop", "prevent"])
					}, [b(e, { name: "play" })], 8, Ue)]),
					_: 1
				}, 8, ["text"]), t.playOnly ? g("", !0) : (T(), _(p, { key: 0 }, [
					b(i, {
						level: V.value,
						onCycle: ge,
						onClick: r[1] ||= I(() => {}, ["stop", "prevent"])
					}, null, 8, ["level"]),
					b(o, { text: B.value ? A(R)("itemActions.removeFavorite") : A(R)("itemActions.addFavorite") }, {
						default: N(() => [v("button", {
							type: "button",
							class: C(["media-card__iconbtn", { "is-active": B.value }]),
							"aria-label": B.value ? A(R)("itemActions.removeFavorite") : A(R)("itemActions.addFavorite"),
							"aria-pressed": B.value ? "true" : "false",
							onClick: I(_e, ["stop", "prevent"])
						}, [b(e, { name: B.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, We)]),
						_: 1
					}, 8, ["text"]),
					b(o, { text: U.value ? A(R)("itemActions.markUnwatchedAria") : A(R)("itemActions.markWatchedAria") }, {
						default: N(() => [v("button", {
							type: "button",
							class: C(["media-card__iconbtn media-card__iconbtn--watched", { "is-active": U.value }]),
							"aria-label": U.value ? A(R)("itemActions.markUnwatchedAria") : A(R)("itemActions.markWatchedAria"),
							"aria-pressed": U.value ? "true" : "false",
							onClick: I(ve, ["stop", "prevent"])
						}, [b(e, { name: U.value ? "eye" : "eye-off" }, null, 8, ["name"])], 10, Ge)]),
						_: 1
					}, 8, ["text"]),
					b(o, { text: A(R)("itemActions.moreInfo") }, {
						default: N(() => [v("button", {
							type: "button",
							class: "media-card__iconbtn",
							"aria-label": A(R)("itemActions.moreInfo"),
							onClick: r[2] ||= I((e) => u("info", t.item), ["stop", "prevent"])
						}, [b(e, { name: "info" })], 8, Ke)]),
						_: 1
					}, 8, ["text"]),
					b(a, {
						open: W.value,
						"onUpdate:open": r[3] ||= (e) => W.value = e,
						items: me.value,
						onSelect: he
					}, {
						default: N(({ toggle: t }) => [b(o, { text: A(R)("itemActions.moreActions") }, {
							default: N(() => [v("button", {
								type: "button",
								class: "media-card__iconbtn",
								"aria-label": A(R)("itemActions.moreActions"),
								"aria-expanded": W.value ? "true" : "false",
								"aria-haspopup": "menu",
								onClick: I(t, ["stop", "prevent"])
							}, [b(e, { name: "more" })], 8, qe)]),
							_: 2
						}, 1032, ["text"])]),
						_: 1
					}, 8, ["open", "items"]),
					t.canMatch ? (T(), h(o, {
						key: 0,
						text: A(R)("itemActions.matchMetadata")
					}, {
						default: N(() => [v("button", {
							type: "button",
							class: "media-card__iconbtn",
							"aria-label": A(R)("itemActions.matchMetadata"),
							onClick: r[4] ||= I((e) => u("match", t.item), ["stop", "prevent"])
						}, [b(e, { name: "search" })], 8, Je)]),
						_: 1
					}, 8, ["text"])) : g("", !0),
					O(n.$slots, "actions", { item: t.item }, void 0, !0)
				], 64))])) : g("", !0)])
			]),
			t.hideCaption ? g("", !0) : (T(), _("div", Ye, [v("div", {
				class: "media-card__caption-title",
				title: t.item.name
			}, k(t.item.name), 9, Xe), v("div", Ze, [t.subtitle == null ? (T(), _(p, { key: 1 }, [
				t.item.year ? (T(), _(p, { key: 0 }, [y(k(t.item.year), 1)], 64)) : g("", !0),
				t.item.year && t.item.runtime ? (T(), _(p, { key: 1 }, [y(" · ")], 64)) : g("", !0),
				t.item.runtime ? (T(), _(p, { key: 2 }, [y(k(t.item.runtime) + "m", 1)], 64)) : g("", !0)
			], 64)) : (T(), _(p, { key: 0 }, [y(k(t.subtitle), 1)], 64))])])),
			q.value ? (T(), h(xe, {
				key: 1,
				"model-value": !0,
				item: t.item,
				"onUpdate:modelValue": r[5] ||= (e) => q.value = !1
			}, null, 8, ["item"])) : g("", !0)
		], 32));
	}
}), [["__scopeId", "data-v-56c43473"]]);
export { fe as a, K as i, xe as n, z as o, q as r, Q as t };

//# sourceMappingURL=MediaCard-DIK79H2Q.js.map