import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { t } from "./mediaTypeIcon-CNNqtg-w.js";
import { n, r } from "./useApiBase-DXTBY90j.js";
import { t as i } from "./useImageSrc-CSM61b-l.js";
import { n as a, t as ee } from "./ThumbRating-BibO10B9.js";
import { t as te } from "./useAuthStore-CfdXKA8K.js";
import { t as ne } from "./useToastStore-C4gUSEOn.js";
import { n as re, t as o } from "./Icon-55iG1rR7.js";
import { t as s } from "./Button-BQPTR6UK.js";
import { t as c } from "./IconButton-DklI1qDM.js";
import { t as ie } from "./Menu-Dcoj2gJ5.js";
import { t as ae } from "./Modal-C5eM_Lpt.js";
import { t as oe } from "./Chip-B7jTUUkb.js";
import { t as se } from "./MediaRow-bovu7VTR.js";
import { a as ce, i as le, n as ue } from "./MediaCard-BpCU_WlC.js";
import { t as de } from "./client-DSrX78E5.js";
import { t as l } from "./safeHref-Be5nFpx7.js";
import { n as fe } from "./useMessages-Qs_FZ56k.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as y, nextTick as pe, normalizeClass as b, normalizeStyle as me, onBeforeUnmount as he, onMounted as x, openBlock as S, ref as C, renderList as w, toDisplayString as T, unref as E, watch as D, withCtx as O, withModifiers as ge } from "vue";
import { routerKey as _e } from "vue-router";
// src/components/MediaDetail.vue?vue&type=script&setup=true&lang.ts
var ve = { class: "media-detail" }, ye = {
	key: 0,
	class: "media-detail__backdrop",
	"aria-hidden": "true"
}, be = ["src", "srcset"], xe = ["src"], Se = {
	key: 0,
	class: "media-detail__ambient-scrim",
	"aria-hidden": "true"
}, Ce = { class: "media-detail__bar" }, we = { class: "media-detail__hero" }, Te = { class: "media-detail__poster" }, Ee = ["src", "alt"], De = {
	key: 1,
	class: "media-detail__fallback",
	"aria-hidden": "true"
}, Oe = { class: "media-detail__info" }, ke = ["src", "alt"], Ae = {
	key: 1,
	class: "media-detail__title"
}, je = { class: "media-detail__meta numeric" }, Me = {
	key: 0,
	class: "media-detail__meta-item"
}, Ne = {
	key: 1,
	class: "media-detail__cert"
}, Pe = {
	key: 2,
	class: "media-detail__meta-item"
}, Fe = { class: "media-detail__type" }, Ie = {
	key: 2,
	class: "media-detail__genres"
}, Le = {
	key: 3,
	class: "media-detail__companies"
}, Re = { class: "media-detail__companies-label" }, ze = { class: "media-detail__company-list" }, Be = ["src", "alt"], Ve = { class: "media-detail__overview" }, He = { class: "media-detail__actions" }, Ue = { class: "media-detail__resume-at numeric" }, We = {
	key: 2,
	class: "media-detail__theme"
}, Ge = {
	key: 4,
	class: "media-detail__links"
}, Ke = { class: "media-detail__links-label" }, qe = { class: "media-detail__links-list" }, Je = ["href", "aria-label"], Ye = {
	key: 5,
	class: "media-detail__credits"
}, Xe = {
	key: 0,
	class: "media-detail__credit-group"
}, Ze = { class: "media-detail__credit-heading" }, Qe = { class: "media-detail__people" }, $e = [
	"disabled",
	"aria-label",
	"onClick"
], et = { class: "media-detail__avatar" }, tt = ["src", "alt"], nt = {
	key: 1,
	class: "media-detail__avatar-initials",
	"aria-hidden": "true"
}, rt = { class: "media-detail__person-name" }, it = {
	key: 0,
	class: "media-detail__person-sub"
}, at = {
	key: 1,
	class: "media-detail__credit-group"
}, ot = { class: "media-detail__credit-heading" }, st = { class: "media-detail__people" }, ct = [
	"disabled",
	"aria-label",
	"onClick"
], lt = { class: "media-detail__avatar" }, ut = ["src", "alt"], dt = {
	key: 1,
	class: "media-detail__avatar-initials",
	"aria-hidden": "true"
}, ft = { class: "media-detail__person-name" }, pt = {
	key: 0,
	class: "media-detail__person-sub"
}, mt = {
	key: 3,
	class: "media-detail__files"
}, ht = { class: "media-detail__files-heading" }, gt = { class: "media-detail__files-list" }, _t = { class: "media-detail__file-path" }, vt = { class: "media-detail__file-meta" }, yt = {
	key: 0,
	class: "media-detail__file-container"
}, bt = {
	key: 1,
	class: "media-detail__file-resolution"
}, xt = { class: "media-detail__file-size" }, St = { class: "media-detail__trailer-embed" }, Ct = ["src", "title"], wt = "phlix.theme.muted", Tt = .35, k = /*@__PURE__*/ v({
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
		let { t: v } = fe(), k = e, A = re, j = a(), Et = y("phlixConfig", null), Dt = te(), M = d(() => j.isFavorite(k.item.id));
		function Ot() {
			j.toggleFavorite(k.item.id, K.value), A("watchlist", k.item);
		}
		let kt = d(() => j.likeLevel(k.item.id)), At = d(() => Dt.isAdmin), N = d(() => j.isWatched(k.item.id));
		function jt() {
			j.toggleWatched(k.item.id, K.value), A("mark-watched", k.item);
		}
		let Mt = {
			movie: "movie",
			series: "tv",
			season: "tv",
			episode: "tv"
		}, Nt = d(() => {
			let e = k.item.external_ids;
			if (!e) return [];
			let t = Mt[k.item.type], n = {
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
		}), P = C(!1), F = C(!1), Pt = d(() => k.item.type === "series" || k.item.type === "season"), Ft = d(() => ce(k.item, {
			isAdmin: At.value,
			isWatched: N.value,
			isSeriesOrSeason: Pt.value,
			canChoosePoster: At.value
		}, v)), It = y(_e, null);
		function Lt(e) {
			let t = le, n = ne();
			switch (e.key) {
				case t.markWatched:
				case t.markUnwatched:
					jt();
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
						t ? It?.hasRoute("player") ? It.push({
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
		function Rt(e) {
			j.setLike(k.item.id, e, K.value);
		}
		let zt = d(() => t(k.item.type)), I = d(() => {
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
		}), Bt = d(() => {
			let e = k.item.production_companies;
			return e?.length ? e.map((e) => ({
				name: e.name,
				logoUrl: e.logo_url ?? null
			})) : k.item.studio ? [{
				name: k.item.studio,
				logoUrl: null
			}] : [];
		});
		function Vt(e) {
			let t = e.trim().split(/\s+/).filter(Boolean);
			return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
		}
		let Ht = d(() => {
			let e = k.resumeSeconds;
			if (!e || e <= 0) return null;
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60), r = Math.floor(e % 60), i = t > 0 ? String(n).padStart(2, "0") : String(n);
			return `${t > 0 ? `${t}:` : ""}${i}:${String(r).padStart(2, "0")}`;
		});
		function Ut(e) {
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
		let R = C(!1), Wt = C(null);
		function Gt() {
			R.value = !0;
		}
		x(() => {
			Wt.value?.complete && (R.value = !0);
		});
		let z = d(() => k.item.backdrop_url_large || k.item.backdrop_url || null), Kt = d(() => k.item.backdrop_srcset || null), B = C(!1);
		function qt() {
			B.value = !0;
		}
		D(z, () => {
			B.value = !1;
		});
		let V = C([]), Jt = d(() => V.value.filter((e) => typeof e.url == "string" && l(e.url) !== void 0)), Yt = d(() => !!k.item.trailer_url || Jt.value.length > 0), Xt = /^[A-Za-z0-9_-]{1,20}$/, H = d(() => {
			let e = k.item.trailer_site, t = k.item.trailer_key;
			return e !== "YouTube" || !t || !Xt.test(t) ? null : `https://www.youtube.com/embed/${t}`;
		}), U = C(!1), Zt = y("apiBase", void 0) !== void 0;
		async function Qt() {
			if (k.item.trailer_url) {
				V.value = [];
				return;
			}
			let e = k.item.id;
			if (e && Zt) try {
				let t = await J().getTrailers(e);
				if (k.item.id !== e || k.item.trailer_url) return;
				V.value = t.trailers;
			} catch {
				V.value = [];
			}
		}
		x(Qt), D(() => [k.item.id, k.item.trailer_url], Qt);
		function $t() {
			if (H.value) {
				U.value = !0;
				return;
			}
			let e = k.item.trailer_url ? l(k.item.trailer_url) : void 0, t = Jt.value[0], n = t ? l(t.url) : void 0, r = e ?? n;
			r && typeof window < "u" && window.open(r, "_blank", "noopener,noreferrer");
		}
		let W = d(() => k.item.logo_url || null), G = C(!1);
		function en() {
			G.value = !0;
		}
		let tn = d(() => !!W.value && !G.value);
		D(W, () => {
			G.value = !1;
		});
		let K = n(), q = null;
		function J() {
			return q ? q.setBaseUrl(K.value) : q = new de({ baseUrl: K.value }), q;
		}
		let { imgSrc: Y, imgSrcset: nn } = i(), rn = r(), X = d(() => {
			let e = k.item.theme_audio_url;
			return e ? /^https?:\/\//.test(e) ? e : `${rn.value || K.value || (Et?.apiBase ?? "")}${e}` : null;
		});
		function an() {
			if (typeof localStorage > "u") return !0;
			try {
				return localStorage.getItem(wt) !== "false";
			} catch {
				return !0;
			}
		}
		function on(e) {
			if (typeof localStorage < "u") try {
				localStorage.setItem(wt, e ? "true" : "false");
			} catch {}
		}
		let Z = C(null), Q = C(an()), $ = C(!1), sn = d(() => Q.value ? "mute" : "volume"), cn = d(() => Q.value ? v("player.themeUnmute") : v("player.themeMute"));
		function ln() {
			let e = Z.value;
			e && (e.muted = Q.value, e.volume = Q.value ? 0 : Tt);
		}
		function un() {
			let e = Z.value;
			e && !$.value && (ln(), e.play()?.catch(() => {}));
		}
		function dn() {
			let e = Z.value;
			e && (e.pause(), e.src = "", e.load());
		}
		function fn() {
			Q.value = !Q.value, on(Q.value), ln(), Q.value || un();
		}
		function pn() {
			$.value = !0, dn();
		}
		return x(() => {
			X.value && un();
		}), D(X, (e, t) => {
			e !== t && (dn(), $.value = !1, e && pe(() => {
				X.value && un();
			}));
		}), he(() => {
			dn();
		}), (t, n) => (S(), m("article", ve, [
			z.value ? (S(), m("div", ye, [h("img", {
				class: b(["media-detail__backdrop-img", { "is-loaded": B.value }]),
				src: E(Y)(z.value),
				srcset: E(nn)(Kt.value) || void 0,
				sizes: "100vw",
				alt: "",
				loading: "lazy",
				decoding: "async",
				fetchpriority: "high",
				onLoad: qt
			}, null, 42, be), n[10] ||= h("div", { class: "media-detail__backdrop-scrim" }, null, -1)])) : p("", !0),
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
			}, null, 8, xe)) : p("", !0),
			e.item.poster_url ? (S(), m(u, { key: 2 }, [h("div", {
				class: "media-detail__ambient",
				style: me({ backgroundImage: `url(${E(Y)(e.item.poster_url)})` }),
				"aria-hidden": "true"
			}, null, 4), z.value ? p("", !0) : (S(), m("div", Se))], 64)) : p("", !0),
			h("div", Ce, [e.showBack ? (S(), f(s, {
				key: 0,
				variant: "ghost",
				size: "sm",
				"left-icon": "arrow-left",
				onClick: n[0] ||= (e) => A("back")
			}, {
				default: O(() => [g(T(E(v)("player.back")), 1)]),
				_: 1
			})) : p("", !0)]),
			h("div", we, [h("div", Te, [e.item.poster_url ? (S(), m("img", {
				key: 0,
				ref_key: "imgEl",
				ref: Wt,
				class: b(["media-detail__img", { "is-loaded": R.value }]),
				src: E(Y)(e.item.poster_url),
				alt: e.item.name,
				decoding: "async",
				fetchpriority: "high",
				onLoad: Gt
			}, null, 42, Ee)) : (S(), m("div", De, [_(o, { name: zt.value }, null, 8, ["name"])]))]), h("div", Oe, [
				tn.value ? (S(), m("img", {
					key: 0,
					class: "media-detail__logo",
					src: E(Y)(W.value),
					alt: e.item.name,
					decoding: "async",
					onError: en
				}, null, 40, ke)) : (S(), m("h1", Ae, T(e.item.name), 1)),
				h("div", je, [
					e.item.year ? (S(), m("span", Me, [_(o, {
						name: "calendar",
						class: "media-detail__meta-icon"
					}), g(T(e.item.year), 1)])) : p("", !0),
					e.item.rating ? (S(), m("span", Ne, T(e.item.rating), 1)) : p("", !0),
					e.item.runtime ? (S(), m("span", Pe, T(E(v)("media.runtimeMinutes", { minutes: e.item.runtime })), 1)) : p("", !0),
					h("span", Fe, T(e.item.type), 1)
				]),
				e.item.genres?.length ? (S(), m("div", Ie, [(S(!0), m(u, null, w(e.item.genres, (t) => (S(), f(oe, {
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
				Bt.value.length ? (S(), m("div", Le, [h("span", Re, T(E(v)("detail.studios")), 1), h("div", ze, [(S(!0), m(u, null, w(Bt.value, (t) => (S(), f(oe, {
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
					}, null, 8, Be)) : p("", !0), h("span", null, T(t.name), 1)]),
					_: 2
				}, 1032, [
					"disabled",
					"aria-label",
					"onClick"
				]))), 128))])])) : p("", !0),
				h("p", Ve, T(e.item.overview || E(v)("detail.noOverview")), 1),
				h("div", He, [
					_(s, {
						variant: "solid",
						"left-icon": "play",
						onClick: n[1] ||= (t) => A("play", e.item)
					}, {
						default: O(() => [g(T(E(v)("player.play")), 1)]),
						_: 1
					}),
					Ht.value ? (S(), f(s, {
						key: 0,
						variant: "outline",
						"left-icon": "rewind",
						onClick: n[2] ||= (t) => A("resume", e.item)
					}, {
						default: O(() => [g(T(E(v)("player.resume")) + " ", 1), h("span", Ue, T(Ht.value), 1)]),
						_: 1
					})) : p("", !0),
					Yt.value ? (S(), f(s, {
						key: 1,
						variant: "outline",
						"left-icon": "film",
						class: "media-detail__trailer-btn",
						onClick: $t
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
						onClick: Ot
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
						"aria-label": N.value ? E(v)("itemActions.markUnwatchedAria") : E(v)("itemActions.markWatchedAria"),
						"aria-pressed": N.value ? "true" : "false",
						onClick: jt
					}, {
						default: O(() => [g(T(N.value ? E(v)("itemActions.watched") : E(v)("itemActions.markWatched")), 1)]),
						_: 1
					}, 8, [
						"class",
						"left-icon",
						"aria-label",
						"aria-pressed"
					]),
					_(ee, {
						level: kt.value,
						onCycle: Rt
					}, null, 8, ["level"]),
					X.value && !$.value ? (S(), m("div", We, [_(c, {
						variant: "ghost",
						class: "media-detail__theme-btn",
						name: sn.value,
						label: cn.value,
						pressed: !Q.value,
						onClick: fn
					}, null, 8, [
						"name",
						"label",
						"pressed"
					]), _(c, {
						variant: "ghost",
						class: "media-detail__theme-btn",
						name: "x",
						label: E(v)("player.themeStop"),
						onClick: pn
					}, null, 8, ["label"])])) : p("", !0),
					_(ie, {
						open: P.value,
						"onUpdate:open": n[3] ||= (e) => P.value = e,
						items: Ft.value,
						onSelect: Lt
					}, {
						default: O(({ toggle: e }) => [_(c, {
							variant: "ghost",
							name: "more",
							label: E(v)("itemActions.moreActions"),
							"aria-expanded": P.value ? "true" : "false",
							"aria-haspopup": "menu",
							onClick: ge(e, ["stop", "prevent"])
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
				Nt.value.length ? (S(), m("div", Ge, [h("span", Ke, T(E(v)("detail.links")), 1), h("div", qe, [(S(!0), m(u, null, w(Nt.value, (e) => (S(), m("a", {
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
				})], 8, Je))), 128))])])) : p("", !0),
				L.value.length || I.value.length ? (S(), m("div", Ye, [L.value.length ? (S(), m("section", Xe, [h("h2", Ze, T(E(v)("detail.crew")), 1), h("ul", Qe, [(S(!0), m(u, null, w(L.value, (t, n) => (S(), m("li", { key: `crew-${n}-${t.name}` }, [h("button", {
					type: "button",
					class: "media-detail__person",
					disabled: !e.chipsClickable,
					"aria-label": e.chipsClickable ? E(v)("detail.showTitlesWith", { name: t.name }) : void 0,
					onClick: (n) => e.chipsClickable && A("actor", t.name)
				}, [
					h("span", et, [t.profileUrl ? (S(), m("img", {
						key: 0,
						class: "media-detail__avatar-img",
						src: E(Y)(t.profileUrl),
						alt: t.name,
						loading: "lazy",
						decoding: "async"
					}, null, 8, tt)) : (S(), m("span", nt, T(Vt(t.name)), 1))]),
					h("span", rt, T(t.name), 1),
					t.sub ? (S(), m("span", it, T(t.sub), 1)) : p("", !0)
				], 8, $e)]))), 128))])])) : p("", !0), I.value.length ? (S(), m("section", at, [h("h2", ot, T(E(v)("detail.cast")), 1), h("ul", st, [(S(!0), m(u, null, w(I.value, (t, n) => (S(), m("li", { key: `cast-${n}-${t.name}` }, [h("button", {
					type: "button",
					class: "media-detail__person",
					disabled: !e.chipsClickable,
					"aria-label": e.chipsClickable ? E(v)("detail.showTitlesWith", { name: t.name }) : void 0,
					onClick: (n) => e.chipsClickable && A("actor", t.name)
				}, [
					h("span", lt, [t.profileUrl ? (S(), m("img", {
						key: 0,
						class: "media-detail__avatar-img",
						src: E(Y)(t.profileUrl),
						alt: t.name,
						loading: "lazy",
						decoding: "async"
					}, null, 8, ut)) : (S(), m("span", dt, T(Vt(t.name)), 1))]),
					h("span", ft, T(t.name), 1),
					t.sub ? (S(), m("span", pt, T(t.sub), 1)) : p("", !0)
				], 8, ct)]))), 128))])])) : p("", !0)])) : p("", !0)
			])]),
			e.item.files?.length ? (S(), m("section", mt, [h("h2", ht, T(E(v)("detail.files")), 1), h("ul", gt, [(S(!0), m(u, null, w(e.item.files, (e, t) => (S(), m("li", {
				key: t,
				class: "media-detail__file"
			}, [h("span", _t, T(e.path), 1), h("span", vt, [
				e.container ? (S(), m("span", yt, T(e.container), 1)) : p("", !0),
				e.resolution ? (S(), m("span", bt, T(e.resolution), 1)) : p("", !0),
				h("span", xt, T(Ut(e.size_bytes)), 1)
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
				default: O(() => [h("div", St, [h("iframe", {
					class: "media-detail__trailer-iframe",
					src: H.value,
					title: E(v)("detail.trailerFrameTitle", { name: e.item.name }),
					allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
					allowfullscreen: "",
					referrerpolicy: "strict-origin-when-cross-origin"
				}, null, 8, Ct)])]),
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
}), A = /* @__PURE__ */ e({ default: () => j }), j = /*#__PURE__*/ re(k, [["__scopeId", "data-v-ebc93811"]]);
export { A as n, j as t };

//# sourceMappingURL=MediaDetail-Dg03WlZQ.js.map