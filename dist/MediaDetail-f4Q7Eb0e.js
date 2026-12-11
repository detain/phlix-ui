import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { t } from "./mediaTypeIcon-CNNqtg-w.js";
import { n, r } from "./useApiBase-DXTBY90j.js";
import { t as i } from "./useImageSrc-CSM61b-l.js";
import { n as a, t as ee } from "./ThumbRating-D_g2-YF_.js";
import { t as te } from "./useAuthStore-B8zIwpSe.js";
import { t as ne } from "./useToastStore-C4gUSEOn.js";
import { d as o, f as re } from "./messages-CJrHtZON.js";
import { t as s } from "./Button-vXcAhJq4.js";
import { t as c } from "./IconButton-Ce53tFA4.js";
import { t as ie } from "./Menu-D-Zrss3K.js";
import { t as ae } from "./Modal-B8-acZLs.js";
import { t as oe } from "./Chip-x5loUeCe.js";
import { t as se } from "./MediaRow-h-MfcwAb.js";
import { a as ce, i as le, n as ue } from "./MediaCard-D1EBKN69.js";
import { t as de } from "./client-CK5-Gw7N.js";
import { t as l } from "./safeHref-Be5nFpx7.js";
import { t as fe } from "./safeUrl-CQ7fJ9pi.js";
import { n as pe } from "./useMessages-YyT0f4xD.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as y, nextTick as me, normalizeClass as b, normalizeStyle as he, onBeforeUnmount as ge, onMounted as x, openBlock as S, ref as C, renderList as w, toDisplayString as T, unref as E, watch as D, withCtx as O, withModifiers as _e } from "vue";
import { routerKey as ve } from "vue-router";
// src/components/MediaDetail.vue?vue&type=script&setup=true&lang.ts
var ye = { class: "media-detail" }, be = {
	key: 0,
	class: "media-detail__backdrop",
	"aria-hidden": "true"
}, xe = ["src", "srcset"], Se = ["src"], Ce = {
	key: 0,
	class: "media-detail__ambient-scrim",
	"aria-hidden": "true"
}, we = { class: "media-detail__bar" }, Te = { class: "media-detail__hero" }, Ee = { class: "media-detail__poster" }, De = ["src", "alt"], Oe = {
	key: 1,
	class: "media-detail__fallback",
	"aria-hidden": "true"
}, ke = { class: "media-detail__info" }, Ae = ["src", "alt"], je = {
	key: 1,
	class: "media-detail__title"
}, Me = { class: "media-detail__meta numeric" }, Ne = {
	key: 0,
	class: "media-detail__meta-item"
}, Pe = {
	key: 1,
	class: "media-detail__cert"
}, Fe = {
	key: 2,
	class: "media-detail__meta-item"
}, Ie = { class: "media-detail__type" }, Le = {
	key: 2,
	class: "media-detail__genres"
}, Re = {
	key: 3,
	class: "media-detail__companies"
}, ze = { class: "media-detail__companies-label" }, Be = { class: "media-detail__company-list" }, Ve = ["src", "alt"], He = { class: "media-detail__overview" }, Ue = { class: "media-detail__actions" }, We = { class: "media-detail__resume-at numeric" }, Ge = {
	key: 2,
	class: "media-detail__theme"
}, Ke = {
	key: 4,
	class: "media-detail__links"
}, qe = { class: "media-detail__links-label" }, Je = { class: "media-detail__links-list" }, Ye = ["href", "aria-label"], Xe = {
	key: 5,
	class: "media-detail__credits"
}, Ze = {
	key: 0,
	class: "media-detail__credit-group"
}, Qe = { class: "media-detail__credit-heading" }, $e = { class: "media-detail__people" }, et = [
	"disabled",
	"aria-label",
	"onClick"
], tt = { class: "media-detail__avatar" }, nt = ["src", "alt"], rt = ["data-initials"], it = { class: "media-detail__person-name" }, at = {
	key: 0,
	class: "media-detail__person-sub"
}, ot = {
	key: 1,
	class: "media-detail__credit-group"
}, st = { class: "media-detail__credit-heading" }, ct = { class: "media-detail__people" }, lt = [
	"disabled",
	"aria-label",
	"onClick"
], ut = { class: "media-detail__avatar" }, dt = ["src", "alt"], ft = ["data-initials"], pt = { class: "media-detail__person-name" }, mt = {
	key: 0,
	class: "media-detail__person-sub"
}, ht = {
	key: 3,
	class: "media-detail__files"
}, gt = { class: "media-detail__files-heading" }, _t = { class: "media-detail__files-list" }, vt = { class: "media-detail__file-path" }, yt = { class: "media-detail__file-meta" }, bt = {
	key: 0,
	class: "media-detail__file-container"
}, xt = {
	key: 1,
	class: "media-detail__file-resolution"
}, St = { class: "media-detail__file-size" }, Ct = { class: "media-detail__trailer-embed" }, wt = ["src", "title"], Tt = "phlix.theme.muted", Et = .35, k = /*@__PURE__*/ v({
	__name: "MediaDetail",
	props: {
		item: {},
		resumeSeconds: { default: null },
		similar: { default: () => [] },
		similarLoading: {
			type: Boolean,
			default: !1
		},
		showBack: {
			type: Boolean,
			default: !0
		},
		canMatch: {
			type: Boolean,
			default: !1
		},
		chipsClickable: {
			type: Boolean,
			default: !0
		}
	},
	emits: [
		"play",
		"resume",
		"watchlist",
		"info",
		"match",
		"actor",
		"genre",
		"company",
		"back",
		"mark-watched",
		"refresh",
		"choose-poster",
		"remove",
		"edit-metadata",
		"explore-data"
	],
	setup(e, { emit: re }) {
		let { t: v } = pe(), k = e, A = re, j = a(), Dt = y("phlixConfig", null), Ot = te(), M = d(() => j.isFavorite(k.item.id));
		function kt() {
			j.toggleFavorite(k.item.id, K.value), A("watchlist", k.item);
		}
		let At = d(() => j.likeLevel(k.item.id)), jt = d(() => Ot.isAdmin), N = d(() => j.isWatched(k.item.id));
		function Mt() {
			j.toggleWatched(k.item.id, K.value), A("mark-watched", k.item);
		}
		let Nt = {
			movie: "movie",
			series: "tv",
			season: "tv",
			episode: "tv"
		}, Pt = d(() => {
			let e = k.item.external_ids;
			if (!e) return [];
			let t = Nt[k.item.type], n = {
				...t ? { tmdb: {
					label: "TMDB",
					url: (e) => `https://www.themoviedb.org/${t}/${encodeURIComponent(e)}`
				} } : {},
				imdb: {
					label: "IMDb",
					url: (e) => `https://www.imdb.com/title/${encodeURIComponent(e)}/`
				},
				tvdb: {
					label: "TheTVDB",
					url: (e) => `https://thetvdb.com/dereferrer/series/${encodeURIComponent(e)}`
				},
				anidb: {
					label: "AniDB",
					url: (e) => `https://anidb.net/anime/${encodeURIComponent(e)}`
				},
				tvmaze: {
					label: "TVmaze",
					url: (e) => `https://www.tvmaze.com/shows/${encodeURIComponent(e)}`
				},
				trakt: {
					label: "Trakt",
					url: (e) => `https://trakt.tv/search/trakt/${encodeURIComponent(e)}`
				}
			}, r = [];
			for (let [t, i] of Object.entries(e)) {
				let e = typeof i == "string" ? i.trim() : i == null ? "" : String(i).trim();
				if (!e) continue;
				let a = n[t.toLowerCase()];
				a && r.push({
					key: t,
					label: a.label,
					url: a.url(e)
				});
			}
			return r;
		}), P = C(!1), F = C(!1), Ft = d(() => k.item.type === "series" || k.item.type === "season"), It = d(() => ce(k.item, {
			isAdmin: jt.value,
			isWatched: N.value,
			isSeriesOrSeason: Ft.value,
			canChoosePoster: jt.value
		}, v)), Lt = y(ve, null);
		function Rt(e) {
			let t = le, n = ne();
			switch (e.key) {
				case t.markWatched:
				case t.markUnwatched:
					Mt();
					break;
				case t.addToPlaylist:
					F.value = !0;
					break;
				case t.download:
					n.info(v("itemActions.downloadPreparing")), J().getDownloadUrl(k.item.id).then(({ url: e }) => {
						let t = l(e);
						t ? (window.open(t, "_blank", "noopener"), n.success(v("itemActions.downloadStarted"))) : n.error(v("itemActions.downloadUnsafe"));
					}).catch((e) => {
						n.error(v("itemActions.downloadFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.missingEpisodes:
					n.info(v("itemActions.missingLoading")), J().getMissingEpisodes(k.item.id).then((e) => {
						let t = e.missing_episodes.length;
						t === 0 ? n.success(v("itemActions.noMissingEpisodes")) : n.warning(v("itemActions.missingEpisodesCount", { count: t }));
					}).catch((e) => {
						n.error(v("itemActions.missingEpisodesFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.shuffle:
					J().shufflePlay(k.item.id).then((e) => {
						let t = Array.isArray(e?.shuffled_ids) ? e.shuffled_ids[0] : void 0;
						t ? Lt?.hasRoute("player") ? Lt.push({
							name: "player",
							params: { id: t }
						}).catch(() => {}) : n.success(v("itemActions.shuffleQueued")) : n.info(v("itemActions.shuffleNothing"));
					}).catch((e) => {
						n.error(v("itemActions.shuffleFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.editMetadata:
					A("edit-metadata", k.item);
					break;
				case t.exploreData:
					A("explore-data", k.item);
					break;
				case t.matchMetadata:
					A("refresh", k.item);
					break;
				case t.editImages:
					A("choose-poster", k.item);
					break;
				case t.remove:
					A("remove", k.item);
					break;
				default: n.info(v("detail.notYetAvailable", { action: e.label }));
			}
		}
		function zt(e) {
			j.setLike(k.item.id, e, K.value);
		}
		let Bt = d(() => t(k.item.type)), I = d(() => {
			let e = k.item.cast;
			return e?.length ? e.slice(0, 12).map((e) => ({
				name: e.name,
				sub: e.role ?? null,
				profileUrl: e.profile_url ?? null
			})) : (k.item.actors ?? []).slice(0, 12).map((e) => ({
				name: e,
				sub: null,
				profileUrl: null
			}));
		}), L = d(() => {
			let e = k.item.crew;
			return e?.length ? e.slice(0, 8).map((e) => ({
				name: e.name,
				sub: e.job ?? null,
				profileUrl: e.profile_url ?? null
			})) : k.item.director ? [{
				name: k.item.director,
				sub: v("detail.director"),
				profileUrl: null
			}] : [];
		}), Vt = d(() => {
			let e = k.item.production_companies;
			return e?.length ? e.map((e) => ({
				name: e.name,
				logoUrl: e.logo_url ?? null
			})) : k.item.studio ? [{
				name: k.item.studio,
				logoUrl: null
			}] : [];
		});
		function Ht(e) {
			let t = e.trim().split(/\s+/).filter(Boolean);
			return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
		}
		function Ut(e) {
			if (!k.chipsClickable) return;
			let t = v("detail.showTitlesWith", { name: e.name });
			return e.sub ? `${t} — ${e.sub}` : t;
		}
		let Wt = d(() => {
			let e = k.resumeSeconds;
			if (!e || e <= 0) return null;
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60), r = Math.floor(e % 60), i = t > 0 ? String(n).padStart(2, "0") : String(n);
			return `${t > 0 ? `${t}:` : ""}${i}:${String(r).padStart(2, "0")}`;
		});
		function Gt(e) {
			if (e <= 0) return "0 B";
			let t = [
				"B",
				"KB",
				"MB",
				"GB",
				"TB"
			], n = 0, r = e;
			for (; r >= 1024 && n < t.length - 1;) r /= 1024, n++;
			return n === 0 && e >= 960 && (n = 1, r = e / 1024), n > 0 && Math.round(r) === 1 ? `1 ${t[n]}` : `${r.toFixed(+(r < 100))} ${t[n]}`;
		}
		let R = C(!1), Kt = C(null);
		function qt() {
			R.value = !0;
		}
		x(() => {
			Kt.value?.complete && (R.value = !0);
		});
		let z = d(() => k.item.backdrop_url_large || k.item.backdrop_url || null), Jt = d(() => k.item.backdrop_srcset || null), B = C(!1);
		function Yt() {
			B.value = !0;
		}
		D(z, () => {
			B.value = !1;
		});
		let V = C([]), Xt = d(() => V.value.filter((e) => typeof e.url == "string" && l(e.url) !== void 0)), Zt = d(() => !!k.item.trailer_url || Xt.value.length > 0), Qt = /^[A-Za-z0-9_-]{1,20}$/, H = d(() => {
			let e = k.item.trailer_site, t = k.item.trailer_key;
			return e !== "YouTube" || !t || !Qt.test(t) ? null : `https://www.youtube.com/embed/${t}`;
		}), U = C(!1), $t = y("apiBase", void 0) !== void 0;
		async function en() {
			if (k.item.trailer_url) {
				V.value = [];
				return;
			}
			let e = k.item.id;
			if (e && $t) try {
				let t = await J().getTrailers(e);
				if (k.item.id !== e || k.item.trailer_url) return;
				V.value = t.trailers;
			} catch {
				V.value = [];
			}
		}
		x(en), D(() => [k.item.id, k.item.trailer_url], en);
		function tn() {
			if (H.value) {
				U.value = !0;
				return;
			}
			let e = k.item.trailer_url ? l(k.item.trailer_url) : void 0, t = Xt.value[0], n = t ? l(t.url) : void 0, r = e ?? n;
			r && typeof window < "u" && window.open(r, "_blank", "noopener,noreferrer");
		}
		let W = d(() => k.item.logo_url || null), G = C(!1);
		function nn() {
			G.value = !0;
		}
		let rn = d(() => !!W.value && !G.value);
		D(W, () => {
			G.value = !1;
		});
		let K = n(), q = null;
		function J() {
			return q ? q.setBaseUrl(K.value) : q = new de({ baseUrl: K.value }), q;
		}
		let { imgSrc: Y, imgSrcset: an } = i(), on = r(), X = d(() => {
			let e = k.item.theme_audio_url;
			return e ? /^https?:\/\//.test(e) ? e : `${on.value || K.value || (Dt?.apiBase ?? "")}${e}` : null;
		});
		function sn() {
			if (typeof localStorage > "u") return !0;
			try {
				return localStorage.getItem(Tt) !== "false";
			} catch {
				return !0;
			}
		}
		function cn(e) {
			if (typeof localStorage < "u") try {
				localStorage.setItem(Tt, e ? "true" : "false");
			} catch {}
		}
		let Z = C(null), Q = C(sn()), $ = C(!1), ln = d(() => Q.value ? "mute" : "volume"), un = d(() => Q.value ? v("player.themeUnmute") : v("player.themeMute"));
		function dn() {
			let e = Z.value;
			e && (e.muted = Q.value, e.volume = Q.value ? 0 : Et);
		}
		function fn() {
			let e = Z.value;
			e && !$.value && (dn(), e.play()?.catch(() => {}));
		}
		function pn() {
			let e = Z.value;
			e && (e.pause(), e.src = "", e.load());
		}
		function mn() {
			Q.value = !Q.value, cn(Q.value), dn(), Q.value || fn();
		}
		function hn() {
			$.value = !0, pn();
		}
		return x(() => {
			X.value && fn();
		}), D(X, (e, t) => {
			e !== t && (pn(), $.value = !1, e && me(() => {
				X.value && fn();
			}));
		}), ge(() => {
			pn();
		}), (t, n) => (S(), m("article", ye, [
			z.value ? (S(), m("div", be, [h("img", {
				class: b(["media-detail__backdrop-img", { "is-loaded": B.value }]),
				src: E(Y)(z.value),
				srcset: E(an)(Jt.value) || void 0,
				sizes: "100vw",
				alt: "",
				loading: "lazy",
				decoding: "async",
				fetchpriority: "high",
				onLoad: Yt
			}, null, 42, xe), n[10] ||= h("div", { class: "media-detail__backdrop-scrim" }, null, -1)])) : p("", !0),
			X.value ? (S(), m("audio", {
				key: 1,
				ref_key: "themeAudioEl",
				ref: Z,
				src: X.value,
				class: "media-detail__theme-audio",
				loop: "",
				preload: "auto",
				"aria-hidden": "true",
				tabindex: "-1"
			}, null, 8, Se)) : p("", !0),
			e.item.poster_url ? (S(), m(u, { key: 2 }, [h("div", {
				class: "media-detail__ambient",
				style: he({ backgroundImage: `url("${E(fe)(E(Y)(e.item.poster_url))}")` }),
				"aria-hidden": "true"
			}, null, 4), z.value ? p("", !0) : (S(), m("div", Ce))], 64)) : p("", !0),
			h("div", we, [e.showBack ? (S(), f(s, {
				key: 0,
				variant: "ghost",
				size: "sm",
				"left-icon": "arrow-left",
				onClick: n[0] ||= (e) => A("back")
			}, {
				default: O(() => [g(T(E(v)("player.back")), 1)]),
				_: 1
			})) : p("", !0)]),
			h("div", Te, [h("div", Ee, [e.item.poster_url ? (S(), m("img", {
				key: 0,
				ref_key: "imgEl",
				ref: Kt,
				class: b(["media-detail__img", { "is-loaded": R.value }]),
				src: E(Y)(e.item.poster_url),
				alt: e.item.name,
				decoding: "async",
				fetchpriority: "high",
				onLoad: qt
			}, null, 42, De)) : (S(), m("div", Oe, [_(o, { name: Bt.value }, null, 8, ["name"])]))]), h("div", ke, [
				rn.value ? (S(), m("img", {
					key: 0,
					class: "media-detail__logo",
					src: E(Y)(W.value),
					alt: e.item.name,
					decoding: "async",
					onError: nn
				}, null, 40, Ae)) : (S(), m("h1", je, T(e.item.name), 1)),
				h("div", Me, [
					e.item.year ? (S(), m("span", Ne, [_(o, {
						name: "calendar",
						class: "media-detail__meta-icon"
					}), g(T(e.item.year), 1)])) : p("", !0),
					e.item.rating ? (S(), m("span", Pe, T(e.item.rating), 1)) : p("", !0),
					e.item.runtime ? (S(), m("span", Fe, T(E(v)("media.runtimeMinutes", { minutes: e.item.runtime })), 1)) : p("", !0),
					h("span", Ie, T(e.item.type), 1)
				]),
				e.item.genres?.length ? (S(), m("div", Le, [(S(!0), m(u, null, w(e.item.genres, (t) => (S(), f(oe, {
					key: t,
					size: "sm",
					class: "media-detail__genre",
					disabled: !e.chipsClickable,
					"aria-label": e.chipsClickable ? E(v)("detail.showNameTitles", { name: t }) : void 0,
					onClick: (e) => A("genre", t)
				}, {
					default: O(() => [g(T(t), 1)]),
					_: 2
				}, 1032, [
					"disabled",
					"aria-label",
					"onClick"
				]))), 128))])) : p("", !0),
				Vt.value.length ? (S(), m("div", Re, [h("span", ze, T(E(v)("detail.studios")), 1), h("div", Be, [(S(!0), m(u, null, w(Vt.value, (t) => (S(), f(oe, {
					key: t.name,
					size: "sm",
					class: "media-detail__company",
					disabled: !e.chipsClickable,
					"aria-label": e.chipsClickable ? E(v)("detail.showNameTitles", { name: t.name }) : void 0,
					onClick: (e) => A("company", t.name)
				}, {
					default: O(() => [t.logoUrl ? (S(), m("img", {
						key: 0,
						class: "media-detail__company-logo",
						src: E(Y)(t.logoUrl),
						alt: t.name,
						loading: "lazy",
						decoding: "async"
					}, null, 8, Ve)) : p("", !0), h("span", null, T(t.name), 1)]),
					_: 2
				}, 1032, [
					"disabled",
					"aria-label",
					"onClick"
				]))), 128))])])) : p("", !0),
				h("p", He, T(e.item.overview || E(v)("detail.noOverview")), 1),
				h("div", Ue, [
					_(s, {
						variant: "solid",
						"left-icon": "play",
						onClick: n[1] ||= (t) => A("play", e.item)
					}, {
						default: O(() => [g(T(E(v)("player.play")), 1)]),
						_: 1
					}),
					Wt.value ? (S(), f(s, {
						key: 0,
						variant: "outline",
						"left-icon": "rewind",
						onClick: n[2] ||= (t) => A("resume", e.item)
					}, {
						default: O(() => [g(T(E(v)("player.resume")) + " ", 1), h("span", We, T(Wt.value), 1)]),
						_: 1
					})) : p("", !0),
					Zt.value ? (S(), f(s, {
						key: 1,
						variant: "outline",
						"left-icon": "film",
						class: "media-detail__trailer-btn",
						onClick: tn
					}, {
						default: O(() => [g(T(E(v)("detail.playTrailer")), 1)]),
						_: 1
					})) : p("", !0),
					_(s, {
						variant: "ghost",
						class: b(["media-detail__favorite", { "is-active": M.value }]),
						"left-icon": M.value ? "bookmark" : "bookmark-plus",
						"aria-label": M.value ? E(v)("itemActions.removeFavorite") : E(v)("itemActions.addFavorite"),
						"aria-pressed": M.value ? "true" : "false",
						onClick: kt
					}, {
						default: O(() => [g(T(M.value ? E(v)("itemActions.inFavorites") : E(v)("itemActions.watchlist")), 1)]),
						_: 1
					}, 8, [
						"class",
						"left-icon",
						"aria-label",
						"aria-pressed"
					]),
					_(s, {
						variant: "ghost",
						class: b(["media-detail__watched", { "is-active": N.value }]),
						"left-icon": N.value ? "eye" : "eye-off",
						"aria-pressed": N.value ? "true" : "false",
						onClick: Mt
					}, {
						default: O(() => [g(T(N.value ? E(v)("itemActions.watched") : E(v)("itemActions.markWatched")), 1)]),
						_: 1
					}, 8, [
						"class",
						"left-icon",
						"aria-pressed"
					]),
					_(ee, {
						level: At.value,
						onCycle: zt
					}, null, 8, ["level"]),
					X.value && !$.value ? (S(), m("div", Ge, [_(c, {
						variant: "ghost",
						class: "media-detail__theme-btn",
						name: ln.value,
						label: un.value,
						pressed: !Q.value,
						onClick: mn
					}, null, 8, [
						"name",
						"label",
						"pressed"
					]), _(c, {
						variant: "ghost",
						class: "media-detail__theme-btn",
						name: "x",
						label: E(v)("player.themeStop"),
						onClick: hn
					}, null, 8, ["label"])])) : p("", !0),
					_(ie, {
						open: P.value,
						"onUpdate:open": n[3] ||= (e) => P.value = e,
						items: It.value,
						onSelect: Rt
					}, {
						default: O(({ toggle: e }) => [_(c, {
							variant: "ghost",
							name: "more",
							label: E(v)("itemActions.moreActions"),
							"aria-expanded": P.value ? "true" : "false",
							"aria-haspopup": "menu",
							onClick: _e(e, ["stop", "prevent"])
						}, null, 8, [
							"label",
							"aria-expanded",
							"onClick"
						])]),
						_: 1
					}, 8, ["open", "items"]),
					e.canMatch ? (S(), f(s, {
						key: 3,
						variant: "outline",
						"left-icon": "search",
						onClick: n[4] ||= (t) => A("match", e.item)
					}, {
						default: O(() => [g(T(E(v)("itemActions.matchMetadata")), 1)]),
						_: 1
					})) : p("", !0)
				]),
				Pt.value.length ? (S(), m("div", Ke, [h("span", qe, T(E(v)("detail.links")), 1), h("div", Je, [(S(!0), m(u, null, w(Pt.value, (e) => (S(), m("a", {
					key: e.key,
					class: "media-detail__link",
					href: E(l)(e.url),
					target: "_blank",
					rel: "noopener noreferrer",
					"aria-label": E(v)("detail.openExternal", { provider: e.label })
				}, [h("span", null, T(e.label), 1), _(o, {
					name: "arrow-right",
					class: "media-detail__link-icon",
					"aria-hidden": "true"
				})], 8, Ye))), 128))])])) : p("", !0),
				L.value.length || I.value.length ? (S(), m("div", Xe, [L.value.length ? (S(), m("section", Ze, [h("h2", Qe, T(E(v)("detail.crew")), 1), h("ul", $e, [(S(!0), m(u, null, w(L.value, (t, n) => (S(), m("li", { key: `crew-${n}-${t.name}` }, [h("button", {
					type: "button",
					class: "media-detail__person",
					disabled: !e.chipsClickable,
					"aria-label": Ut(t),
					onClick: (n) => e.chipsClickable && A("actor", t.name)
				}, [
					h("span", tt, [t.profileUrl ? (S(), m("img", {
						key: 0,
						class: "media-detail__avatar-img",
						src: E(Y)(t.profileUrl),
						alt: t.name,
						loading: "lazy",
						decoding: "async"
					}, null, 8, nt)) : (S(), m("span", {
						key: 1,
						class: "media-detail__avatar-initials",
						"data-initials": Ht(t.name),
						"aria-hidden": "true"
					}, null, 8, rt))]),
					h("span", it, T(t.name), 1),
					t.sub ? (S(), m("span", at, T(" ") + T(t.sub), 1)) : p("", !0)
				], 8, et)]))), 128))])])) : p("", !0), I.value.length ? (S(), m("section", ot, [h("h2", st, T(E(v)("detail.cast")), 1), h("ul", ct, [(S(!0), m(u, null, w(I.value, (t, n) => (S(), m("li", { key: `cast-${n}-${t.name}` }, [h("button", {
					type: "button",
					class: "media-detail__person",
					disabled: !e.chipsClickable,
					"aria-label": Ut(t),
					onClick: (n) => e.chipsClickable && A("actor", t.name)
				}, [
					h("span", ut, [t.profileUrl ? (S(), m("img", {
						key: 0,
						class: "media-detail__avatar-img",
						src: E(Y)(t.profileUrl),
						alt: t.name,
						loading: "lazy",
						decoding: "async"
					}, null, 8, dt)) : (S(), m("span", {
						key: 1,
						class: "media-detail__avatar-initials",
						"data-initials": Ht(t.name),
						"aria-hidden": "true"
					}, null, 8, ft))]),
					h("span", pt, T(t.name), 1),
					t.sub ? (S(), m("span", mt, T(" ") + T(t.sub), 1)) : p("", !0)
				], 8, lt)]))), 128))])])) : p("", !0)])) : p("", !0)
			])]),
			e.item.files?.length ? (S(), m("section", ht, [h("h2", gt, T(E(v)("detail.files")), 1), h("ul", _t, [(S(!0), m(u, null, w(e.item.files, (e, t) => (S(), m("li", {
				key: t,
				class: "media-detail__file"
			}, [h("span", vt, T(e.path), 1), h("span", yt, [
				e.container ? (S(), m("span", bt, T(e.container), 1)) : p("", !0),
				e.resolution ? (S(), m("span", xt, T(e.resolution), 1)) : p("", !0),
				h("span", St, T(Gt(e.size_bytes)), 1)
			])]))), 128))])])) : p("", !0),
			e.similarLoading || e.similar.length ? (S(), f(se, {
				key: 4,
				class: "media-detail__similar",
				title: E(v)("detail.moreLikeThis"),
				items: e.similar,
				loading: e.similarLoading,
				"hide-when-empty": "",
				onPlay: n[5] ||= (e) => A("play", e),
				onWatchlist: n[6] ||= (e) => A("watchlist", e),
				onInfo: n[7] ||= (e) => A("info", e)
			}, null, 8, [
				"title",
				"items",
				"loading"
			])) : p("", !0),
			H.value ? (S(), f(ae, {
				key: 5,
				modelValue: U.value,
				"onUpdate:modelValue": n[8] ||= (e) => U.value = e,
				title: E(v)("detail.trailerModalTitle", { name: e.item.name }),
				size: "lg"
			}, {
				default: O(() => [h("div", Ct, [h("iframe", {
					class: "media-detail__trailer-iframe",
					src: H.value,
					title: E(v)("detail.trailerFrameTitle", { name: e.item.name }),
					allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
					allowfullscreen: "",
					referrerpolicy: "strict-origin-when-cross-origin"
				}, null, 8, wt)])]),
				_: 1
			}, 8, ["modelValue", "title"])) : p("", !0),
			F.value ? (S(), f(ue, {
				key: 6,
				"model-value": !0,
				item: e.item,
				"onUpdate:modelValue": n[9] ||= (e) => F.value = !1
			}, null, 8, ["item"])) : p("", !0)
		]));
	}
}), A = /* @__PURE__ */ e({ default: () => j }), j = /*#__PURE__*/ re(k, [["__scopeId", "data-v-ea0418e0"]]);
export { A as n, j as t };

//# sourceMappingURL=MediaDetail-f4Q7Eb0e.js.map