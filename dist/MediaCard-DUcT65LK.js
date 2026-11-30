import { n as e, t } from "./Icon-55iG1rR7.js";
import { n, t as r } from "./ThumbRating-16BscLmO.js";
import { t as i } from "./Menu-B4et9OFN.js";
import { t as a } from "./Tooltip-DWOGTaO-.js";
import { a as o } from "./usePlayerStore-02-VMJgj.js";
import { n as ee, r as s } from "./useMessages-Qytepu1j.js";
import { n as te } from "./useApiBase-DXTBY90j.js";
import { t as ne } from "./useAuthStore-CWIwYYWk.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { t as ie } from "./mediaTypeIcon-CNNqtg-w.js";
import { t as ae } from "./Modal-CCkDdFjq.js";
import { t as oe } from "./Button-BQPTR6UK.js";
import { t as c } from "./Combobox-Dre17GFH.js";
import { t as l } from "./Spinner-B7jfhsEv.js";
import { t as se } from "./EmptyState-DjfWh3kt.js";
import { E as u, t as ce } from "./client-Uq9jxPhg.js";
import { t as d } from "./safeHref-Be5nFpx7.js";
import { t as le } from "./useImageSrc-CSM61b-l.js";
import { Fragment as f, computed as p, createBlock as m, createCommentVNode as h, createElementBlock as g, createElementVNode as _, createTextVNode as v, createVNode as y, defineComponent as b, inject as x, normalizeClass as S, normalizeStyle as ue, onBeforeUnmount as de, onMounted as C, openBlock as w, ref as T, renderList as E, renderSlot as D, toDisplayString as O, unref as k, vModelText as A, watch as j, withCtx as M, withDirectives as N, withKeys as P, withModifiers as F } from "vue";
import { RouterLink as fe, routerKey as I, useRouter as L } from "vue-router";
// src/composables/usePrefetch.ts
function R() {
	let e = x(I, null), t = /* @__PURE__ */ new WeakSet();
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
var z = "(max-width: 600px) 45vw, 200px";
function B(e) {
	return /(?:^|,)\s*\S+\s+\d+w(?=\s*(?:,|$))/.test(e);
}
function V(e) {
	return Number(e.toFixed(3)).toString();
}
function H(e) {
	if (e == null) return;
	if (typeof e == "string") {
		let t = e.trim();
		return t.length ? t : void 0;
	}
	let t = typeof e.url == "string" ? e.url.trim() : "";
	if (t) return typeof e.width == "number" && Number.isFinite(e.width) && e.width > 0 ? `${t} ${Math.round(e.width)}w` : typeof e.density == "number" && Number.isFinite(e.density) && e.density > 0 ? `${t} ${V(e.density)}x` : t;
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
function W(e, t) {
	let n = U(e);
	if (!n) return {};
	let r = typeof t == "string" ? t.trim() : "";
	return r ? {
		srcset: n,
		sizes: r
	} : B(n) ? {
		srcset: n,
		sizes: z
	} : { srcset: n };
}
// src/components/mediaItemMenu.ts
var G = {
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
s.itemActions.addToPlaylist, s.itemActions.markWatched, s.itemActions.markUnwatched, s.itemActions.download, s.itemActions.missingEpisodes, s.player.shuffle, s.itemActions.matchMetadata, s.itemActions.editMetadata, s.itemActions.editImages, s.itemActions.exploreData, s.itemActions.remove;
function K(e, t, n) {
	let r = G, i = {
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
}, he = ["aria-label"], ge = ["aria-checked", "tabindex"], _e = ["aria-checked", "tabindex"], J = {
	key: 1,
	class: "playlist-picker__panel"
}, Y = {
	key: 1,
	class: "playlist-picker__error",
	role: "alert"
}, ve = {
	key: 2,
	class: "playlist-picker__panel"
}, ye = {
	key: 0,
	class: "playlist-picker__error",
	role: "alert"
}, X = {
	key: 1,
	class: "playlist-picker__field"
}, Z = { class: "playlist-picker__label" }, Q = ["placeholder"], be = /*#__PURE__*/ e(/* @__PURE__ */ b({
	__name: "PlaylistPickerModal",
	props: {
		modelValue: { type: Boolean },
		item: {},
		client: {}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = te(), a = re(), { t: o } = ee(), s = ne(), ie = L();
		function d(e) {
			return q(e.created_by, s.user?.id ?? null, s.isAdmin);
		}
		let le = p(() => ie?.hasRoute("playlists") === !0);
		function f() {
			return n.client ? n.client : new ce({ baseUrl: i.value });
		}
		let b = T("existing"), x = T(null), ue = T(null);
		function de(e) {
			switch (e.key) {
				case "ArrowLeft":
				case "ArrowUp":
					e.preventDefault(), b.value = "existing", x.value?.focus();
					break;
				case "ArrowRight":
				case "ArrowDown": e.preventDefault(), b.value = "new", ue.value?.focus();
			}
		}
		let C = T([]), E = T(!1), D = T(null), F = T(null), I = T(""), R = T(!1), z = p(() => typeof n.item?.library_id == "string" && n.item.library_id.trim() !== ""), B = p(() => C.value.map((e) => ({
			value: e.id,
			label: d(e) ? e.name : o("playlist.sharedReadOnly", { name: e.name }),
			disabled: !d(e)
		}))), V = p(() => R.value || !n.item ? !1 : b.value === "existing" ? F.value !== null : z.value && I.value.trim() !== "");
		j(() => n.modelValue, (e) => {
			e && (b.value = "existing", F.value = null, I.value = "", H());
		}, { immediate: !0 });
		async function H() {
			E.value = !0, D.value = null;
			try {
				C.value = await f().getPlaylists(), F.value = C.value.find((e) => d(e))?.id ?? null;
			} catch (e) {
				D.value = u(e, o("playlist.loadListFailed"));
			} finally {
				E.value = !1;
			}
		}
		function U() {
			r("update:modelValue", !1);
		}
		async function W() {
			let e = n.item;
			if (e && !R.value) {
				R.value = !0;
				try {
					b.value === "existing" ? await G(e, F.value) : await K(e, I.value.trim());
				} finally {
					R.value = !1;
				}
			}
		}
		async function G(e, t) {
			if (!t) return;
			let n = C.value.find((e) => e.id === t);
			if (n && d(n)) try {
				await f().addToPlaylist(t, e.id), a.success(o("playlist.addedTo", { name: n.name })), U();
			} catch (e) {
				a.error(o("playlist.addFailed"), { message: u(e) });
			}
		}
		async function K(e, t) {
			if (!z.value || t === "") return;
			let n = f(), r;
			try {
				r = await n.createPlaylist(t, e.library_id);
			} catch (e) {
				a.error(o("playlist.createFailed"), { message: u(e) });
				return;
			}
			try {
				await n.addToPlaylist(r.id, e.id), a.success(o("playlist.addedTo", { name: r.name })), U();
			} catch (e) {
				let t = u(e);
				a.error(o("playlist.createdAddFailed"), {
					message: t,
					duration: 1e4,
					action: {
						label: o("playlist.deleteEmpty"),
						onClick: () => {
							n.deletePlaylist(r.id).then(() => a.success(o("playlist.emptyDeleted"))).catch((e) => a.error(o("playlist.emptyDeleteFailed"), { message: u(e) }));
						}
					}
				}), U();
			}
		}
		return (t, n) => (w(), m(ae, {
			"model-value": e.modelValue,
			title: k(o)("itemActions.addToPlaylist"),
			size: "sm",
			"onUpdate:modelValue": n[5] ||= (e) => r("update:modelValue", e),
			onClose: U
		}, {
			footer: M(() => [
				le.value ? (w(), m(k(fe), {
					key: 0,
					class: "playlist-picker__manage",
					to: { name: "playlists" },
					"data-testid": "picker-manage-playlists",
					onClick: n[4] ||= (e) => U()
				}, {
					default: M(() => [v(O(k(o)("playlist.manage")), 1)]),
					_: 1
				})) : h("", !0),
				y(oe, {
					variant: "ghost",
					size: "sm",
					onClick: U
				}, {
					default: M(() => [v(O(k(o)("confirm.cancel")), 1)]),
					_: 1
				}),
				y(oe, {
					variant: "solid",
					size: "sm",
					disabled: !V.value,
					loading: R.value,
					onClick: W
				}, {
					default: M(() => [v(O(k(o)("playlist.add")), 1)]),
					_: 1
				}, 8, ["disabled", "loading"])
			]),
			default: M(() => [_("div", pe, [
				e.item ? (w(), g("p", me, O(e.item.name), 1)) : h("", !0),
				_("div", {
					class: "playlist-picker__tabs",
					role: "radiogroup",
					"aria-label": k(o)("playlist.pickerChoice"),
					onKeydown: de
				}, [_("button", {
					ref_key: "existingOptionEl",
					ref: x,
					type: "button",
					role: "radio",
					class: S(["playlist-picker__tab", { "playlist-picker__tab--active": b.value === "existing" }]),
					"aria-checked": b.value === "existing",
					tabindex: b.value === "existing" ? 0 : -1,
					onClick: n[0] ||= (e) => b.value = "existing"
				}, O(k(o)("playlist.existingTab")), 11, ge), _("button", {
					ref_key: "newOptionEl",
					ref: ue,
					type: "button",
					role: "radio",
					class: S(["playlist-picker__tab", { "playlist-picker__tab--active": b.value === "new" }]),
					"aria-checked": b.value === "new",
					tabindex: b.value === "new" ? 0 : -1,
					onClick: n[1] ||= (e) => b.value = "new"
				}, O(k(o)("playlist.newTab")), 11, _e)], 40, he),
				b.value === "existing" ? (w(), g("div", J, [E.value ? (w(), m(l, {
					key: 0,
					label: k(o)("playlist.loadingPlaylists")
				}, null, 8, ["label"])) : D.value ? (w(), g("p", Y, O(D.value), 1)) : C.value.length === 0 ? (w(), m(se, {
					key: 2,
					icon: "list",
					title: k(o)("playlist.noPlaylistsTitle"),
					description: k(o)("playlist.noPlaylistsHint")
				}, null, 8, ["title", "description"])) : (w(), m(c, {
					key: 3,
					modelValue: F.value,
					"onUpdate:modelValue": n[2] ||= (e) => F.value = e,
					options: B.value,
					label: k(o)("playlist.selectLabel"),
					placeholder: k(o)("playlist.selectPlaceholder")
				}, null, 8, [
					"modelValue",
					"options",
					"label",
					"placeholder"
				]))])) : (w(), g("div", ve, [z.value ? (w(), g("label", X, [_("span", Z, O(k(o)("playlist.nameLabel")), 1), N(_("input", {
					"onUpdate:modelValue": n[3] ||= (e) => I.value = e,
					type: "text",
					class: "playlist-picker__input",
					placeholder: k(o)("playlist.namePlaceholder"),
					autocomplete: "off",
					onKeyup: P(W, ["enter"])
				}, null, 40, Q), [[A, I.value]])])) : (w(), g("p", ye, O(k(o)("playlist.noLibraryId")), 1))]))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-b6f8e679"]]), xe = { class: "media-card__poster" }, Se = [
	"href",
	"aria-label",
	"onClick"
], Ce = { class: "visually-hidden" }, we = ["href", "aria-label"], Te = { class: "visually-hidden" }, Ee = [
	"src",
	"srcset",
	"sizes",
	"alt",
	"loading",
	"fetchpriority"
], De = {
	key: 3,
	class: "media-card__fallback",
	"aria-hidden": "true"
}, Oe = { class: "media-card__badges" }, ke = {
	key: 0,
	class: "media-card__badge media-card__badge--new"
}, Ae = {
	key: 1,
	class: "media-card__badge media-card__badge--quality"
}, je = ["aria-valuenow", "aria-label"], Me = { class: "media-card__overlay" }, Ne = { class: "media-card__title" }, Pe = { class: "media-card__meta" }, Fe = {
	key: 0,
	class: "numeric"
}, Ie = {
	key: 1,
	class: "media-card__dot"
}, Le = {
	key: 2,
	class: "media-card__cert"
}, Re = {
	key: 3,
	class: "media-card__dot"
}, ze = {
	key: 4,
	class: "numeric"
}, Be = {
	key: 0,
	class: "media-card__genres"
}, Ve = {
	key: 1,
	class: "media-card__actions"
}, He = ["aria-label"], Ue = ["aria-label", "aria-pressed"], We = ["aria-label", "aria-pressed"], Ge = ["aria-label"], Ke = [
	"aria-label",
	"aria-expanded",
	"onClick"
], qe = ["aria-label"], Je = {
	key: 0,
	class: "media-card__caption"
}, Ye = ["title"], Xe = { class: "media-card__caption-sub numeric" }, $ = /*#__PURE__*/ e(/* @__PURE__ */ b({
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
	setup(e, { emit: s }) {
		let { imgSrc: ae, imgSrcset: oe } = le(), c = e, l = s, se = o(), u = ne(), b = n(), A = te(), j = null;
		function N() {
			return j ? j.setBaseUrl(A.value) : j = new ce({ baseUrl: A.value }), j;
		}
		let P = x(I, null), { t: L } = ee(), z = p(() => b.isFavorite(c.item.id)), B = p(() => b.likeLevel(c.item.id)), V = p(() => u.isAdmin), H = p(() => b.isWatched(c.item.id)), U = T(!1), q = T(!1), pe = p(() => c.item.type === "series" || c.item.type === "season"), me = p(() => (V.value, U.value ? K(c.item, {
			isAdmin: V.value,
			isWatched: H.value,
			isSeriesOrSeason: pe.value,
			canChoosePoster: V.value
		}, L) : []));
		function he(e) {
			let t = G, n = re();
			switch (e.key) {
				case t.markWatched:
				case t.markUnwatched:
					J();
					break;
				case t.addToPlaylist:
					q.value = !0;
					break;
				case t.download:
					n.info(L("itemActions.downloadPreparing")), N().getDownloadUrl(c.item.id).then(({ url: e }) => {
						let t = d(e);
						t ? (window.open(t, "_blank", "noopener"), n.success(L("itemActions.downloadStarted"))) : n.error(L("itemActions.downloadUnsafe"));
					}).catch((e) => {
						n.error(L("itemActions.downloadFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.missingEpisodes:
					n.info(L("itemActions.missingLoading")), N().getMissingEpisodes(c.item.id).then((e) => {
						let t = e.missing_episodes.length;
						t === 0 ? n.success(L("itemActions.noMissingEpisodes")) : n.warning(L("itemActions.missingEpisodesCount", { count: t }));
					}).catch((e) => {
						n.error(L("itemActions.missingEpisodesFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.shuffle:
					N().shufflePlay(c.item.id).then((e) => {
						let t = Array.isArray(e?.shuffled_ids) ? e.shuffled_ids[0] : void 0;
						t ? P?.hasRoute("player") ? P.push({
							name: "player",
							params: { id: t }
						}).catch(() => {}) : n.success(L("itemActions.shuffleQueued")) : n.info(L("itemActions.shuffleNothing"));
					}).catch((e) => {
						n.error(L("itemActions.shuffleFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.editMetadata:
					l("edit-metadata", c.item);
					break;
				case t.exploreData:
					l("explore-data", c.item);
					break;
				case t.matchMetadata:
					l("refresh", c.item);
					break;
				case t.editImages:
					l("choose-poster", c.item);
					break;
				case t.remove:
					l("remove", c.item);
					break;
				default: n.info(`${e.label} isn’t available yet.`);
			}
		}
		function ge(e) {
			b.setLike(c.item.id, e, A.value);
		}
		function _e() {
			b.toggleFavorite(c.item.id, A.value), l("watchlist", c.item);
		}
		function J() {
			b.toggleWatched(c.item.id, A.value), l("mark-watched", c.item);
		}
		let Y = p(() => c.to ?? `/app/media/${c.item.id}`), { prefetch: ve } = R();
		function ye() {
			ve(Y.value);
		}
		let X = T(!1), Z = T(!1), Q = typeof window < "u" && typeof window.matchMedia == "function" ? window.matchMedia("(hover: none)") : null, $ = T(Q?.matches ?? !1);
		function Ze(e) {
			$.value = e.matches;
		}
		C(() => {
			Q && ($.value = Q.matches, Q.addEventListener?.("change", Ze));
		}), de(() => {
			Q?.removeEventListener?.("change", Ze);
		});
		let Qe = p(() => !c.hideActions && (X.value || Z.value || $.value));
		function $e() {
			X.value = !0, ye();
		}
		function et() {
			X.value = !1;
		}
		function tt() {
			Z.value = !0, ye();
		}
		function nt(e) {
			let t = e.relatedTarget, n = e.currentTarget;
			t && n && n.contains(t) || (Z.value = !1);
		}
		let rt = T(!1), it = T(null);
		function at() {
			rt.value = !0;
		}
		C(() => {
			it.value?.complete && (rt.value = !0);
		});
		let ot = p(() => W(c.posterSrcset ?? c.item.poster_srcset, c.posterSizes)), st = p(() => {
			let e = c.item.created_at;
			if (!e) return !1;
			let t = Date.parse(e);
			return !Number.isNaN(t) && Date.now() - t <= c.newWithinDays * 24 * 60 * 60 * 1e3;
		}), ct = p(() => {
			let e = se.resumePositionFor(c.item.id), t = c.item.runtime;
			return !e || !t || t <= 0 ? 0 : Math.min(1, Math.max(0, e / (t * 60)));
		}), lt = p(() => c.item.genres?.slice(0, 3) ?? []);
		return (n, o) => (w(), g("article", {
			class: "media-card",
			onPointerenter: $e,
			onPointerleave: et,
			onFocusin: tt,
			onFocusout: nt
		}, [
			_("div", xe, [
				k(P) ? (w(), m(k(fe), {
					key: 0,
					to: Y.value,
					custom: ""
				}, {
					default: M(({ navigate: t }) => [_("a", {
						href: Y.value,
						class: "media-card__link",
						"aria-label": e.item.name,
						onClick: t
					}, [_("span", Ce, O(e.item.name), 1)], 8, Se)]),
					_: 1
				}, 8, ["to"])) : (w(), g("a", {
					key: 1,
					href: Y.value,
					class: "media-card__link",
					"aria-label": e.item.name
				}, [_("span", Te, O(e.item.name), 1)], 8, we)),
				e.item.poster_url ? (w(), g("img", {
					key: 2,
					ref_key: "imgEl",
					ref: it,
					class: S(["media-card__img", { "is-loaded": rt.value }]),
					src: k(ae)(e.item.poster_url),
					srcset: k(oe)(ot.value.srcset),
					sizes: ot.value.sizes,
					alt: e.item.name,
					loading: e.lazy ? "lazy" : void 0,
					decoding: "async",
					fetchpriority: e.fetchPriority,
					onLoad: at
				}, null, 42, Ee)) : (w(), g("div", De, [y(t, { name: k(ie)(e.item.type) }, null, 8, ["name"])])),
				_("div", Oe, [
					st.value ? (w(), g("span", ke, O(k(L)("media.new")), 1)) : h("", !0),
					D(n.$slots, "badges", { item: e.item }, void 0, !0),
					e.quality ? (w(), g("span", Ae, O(e.quality), 1)) : h("", !0)
				]),
				ct.value > 0 ? (w(), g("div", {
					key: 4,
					class: "media-card__progress",
					role: "progressbar",
					"aria-valuenow": Math.round(ct.value * 100),
					"aria-valuemin": "0",
					"aria-valuemax": "100",
					"aria-label": k(L)("itemActions.resumeProgress", { name: e.item.name })
				}, [_("i", { style: ue({ width: `${ct.value * 100}%` }) }, null, 4)], 8, je)) : h("", !0),
				_("div", Me, [e.hideCaption ? h("", !0) : (w(), g(f, { key: 0 }, [
					_("h3", Ne, O(e.item.name), 1),
					_("div", Pe, [
						e.item.year ? (w(), g("span", Fe, O(e.item.year), 1)) : h("", !0),
						e.item.year && (e.item.rating || e.item.runtime) ? (w(), g("span", Ie)) : h("", !0),
						e.item.rating ? (w(), g("span", Le, O(e.item.rating), 1)) : h("", !0),
						e.item.rating && e.item.runtime ? (w(), g("span", Re)) : h("", !0),
						e.item.runtime ? (w(), g("span", ze, O(e.item.runtime) + "m", 1)) : h("", !0)
					]),
					lt.value.length ? (w(), g("div", Be, [(w(!0), g(f, null, E(lt.value, (e) => (w(), g("span", { key: e }, O(e), 1))), 128))])) : h("", !0)
				], 64)), Qe.value ? (w(), g("div", Ve, [y(a, { text: k(L)("player.play") }, {
					default: M(() => [_("button", {
						type: "button",
						class: "media-card__iconbtn media-card__iconbtn--play",
						"aria-label": k(L)("player.play"),
						onClick: o[0] ||= F((t) => l("play", e.item), ["stop", "prevent"])
					}, [y(t, { name: "play" })], 8, He)]),
					_: 1
				}, 8, ["text"]), e.playOnly ? h("", !0) : (w(), g(f, { key: 0 }, [
					y(r, {
						level: B.value,
						onCycle: ge,
						onClick: o[1] ||= F(() => {}, ["stop", "prevent"])
					}, null, 8, ["level"]),
					y(a, { text: z.value ? k(L)("itemActions.removeFavorite") : k(L)("itemActions.addFavorite") }, {
						default: M(() => [_("button", {
							type: "button",
							class: S(["media-card__iconbtn", { "is-active": z.value }]),
							"aria-label": z.value ? k(L)("itemActions.removeFavorite") : k(L)("itemActions.addFavorite"),
							"aria-pressed": z.value ? "true" : "false",
							onClick: F(_e, ["stop", "prevent"])
						}, [y(t, { name: z.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, Ue)]),
						_: 1
					}, 8, ["text"]),
					y(a, { text: H.value ? k(L)("itemActions.markUnwatchedAria") : k(L)("itemActions.markWatchedAria") }, {
						default: M(() => [_("button", {
							type: "button",
							class: S(["media-card__iconbtn media-card__iconbtn--watched", { "is-active": H.value }]),
							"aria-label": H.value ? k(L)("itemActions.markUnwatchedAria") : k(L)("itemActions.markWatchedAria"),
							"aria-pressed": H.value ? "true" : "false",
							onClick: F(J, ["stop", "prevent"])
						}, [y(t, { name: H.value ? "eye" : "eye-off" }, null, 8, ["name"])], 10, We)]),
						_: 1
					}, 8, ["text"]),
					y(a, { text: k(L)("itemActions.moreInfo") }, {
						default: M(() => [_("button", {
							type: "button",
							class: "media-card__iconbtn",
							"aria-label": k(L)("itemActions.moreInfo"),
							onClick: o[2] ||= F((t) => l("info", e.item), ["stop", "prevent"])
						}, [y(t, { name: "info" })], 8, Ge)]),
						_: 1
					}, 8, ["text"]),
					y(i, {
						open: U.value,
						"onUpdate:open": o[3] ||= (e) => U.value = e,
						items: me.value,
						onSelect: he
					}, {
						default: M(({ toggle: e }) => [y(a, { text: k(L)("itemActions.moreActions") }, {
							default: M(() => [_("button", {
								type: "button",
								class: "media-card__iconbtn",
								"aria-label": k(L)("itemActions.moreActions"),
								"aria-expanded": U.value ? "true" : "false",
								"aria-haspopup": "menu",
								onClick: F(e, ["stop", "prevent"])
							}, [y(t, { name: "more" })], 8, Ke)]),
							_: 2
						}, 1032, ["text"])]),
						_: 1
					}, 8, ["open", "items"]),
					e.canMatch ? (w(), m(a, {
						key: 0,
						text: k(L)("itemActions.matchMetadata")
					}, {
						default: M(() => [_("button", {
							type: "button",
							class: "media-card__iconbtn",
							"aria-label": k(L)("itemActions.matchMetadata"),
							onClick: o[4] ||= F((t) => l("match", e.item), ["stop", "prevent"])
						}, [y(t, { name: "search" })], 8, qe)]),
						_: 1
					}, 8, ["text"])) : h("", !0),
					D(n.$slots, "actions", { item: e.item }, void 0, !0)
				], 64))])) : h("", !0)])
			]),
			e.hideCaption ? h("", !0) : (w(), g("div", Je, [_("div", {
				class: "media-card__caption-title",
				title: e.item.name
			}, O(e.item.name), 9, Ye), _("div", Xe, [e.subtitle == null ? (w(), g(f, { key: 1 }, [
				e.item.year ? (w(), g(f, { key: 0 }, [v(O(e.item.year), 1)], 64)) : h("", !0),
				e.item.year && e.item.runtime ? (w(), g(f, { key: 1 }, [v(" · ")], 64)) : h("", !0),
				e.item.runtime ? (w(), g(f, { key: 2 }, [v(O(e.item.runtime) + "m", 1)], 64)) : h("", !0)
			], 64)) : (w(), g(f, { key: 0 }, [v(O(e.subtitle), 1)], 64))])])),
			q.value ? (w(), m(be, {
				key: 1,
				"model-value": !0,
				item: e.item,
				"onUpdate:modelValue": o[5] ||= (e) => q.value = !1
			}, null, 8, ["item"])) : h("", !0)
		], 32));
	}
}), [["__scopeId", "data-v-56c43473"]]);
export { K as a, G as i, be as n, R as o, q as r, $ as t };

//# sourceMappingURL=MediaCard-DUcT65LK.js.map