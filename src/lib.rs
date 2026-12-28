// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

mod api;
mod assets;
mod badge;
mod chart;
mod commands;
mod discord;
mod errors;
mod feeds;
mod github;
mod incidents;
mod interactions;
mod join;
mod legal;
mod links;
mod machines;
mod missing;
mod page;
mod pager;
mod publications;
mod seo;
mod status;
mod visitors;

use std::sync::Arc;
use std::time::Instant;

use axum::Router;
use axum::extract::{DefaultBodyLimit, State};
use axum::http::{HeaderName, HeaderValue, header};
use axum::middleware::{from_fn, from_fn_with_state, map_response_with_state};
use axum::response::Response;
use axum::routing::{get, post};
use bot_chat::Bot;
use bot_core::Limiter;

pub use interactions::{PublicKey, PublicKeyError};
pub use visitors::visitors;

const POLICY: &str = "default-src 'none'; style-src 'self'; img-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'";

pub(crate) type Shared = State<Arc<Site>>;

#[derive(Debug, Clone, Default)]
pub struct Hashes {
    pub bot: String,
    pub bonk: String,
}

pub struct Site {
    pub bot: Arc<Bot>,
    pub public_key: PublicKey,
    pub github_secret: Vec<u8>,
    pub indexed: bool,
    pub started: Instant,
    pub version: &'static str,
    pub hashes: Hashes,
    pub visitors: Limiter,
}

fn pages() -> Router<Arc<Site>> {
    Router::new()
        .route("/", get(status::page))
        .route("/usage", get(status::usage))
        .route("/versions", get(status::versions))
        .route("/incidents", get(incidents::page))
        .route("/catalog", get(publications::list))
        .route("/catalog/{sequence}", get(publications::one))
        .route("/cli", get(commands::index))
        .route("/cli/{name}", get(commands::one))
        .route("/errors", get(errors::index))
        .route("/errors/{name}", get(errors::one))
        .route("/machines", get(machines::index))
        .route("/machines/{id}", get(machines::one))
        .route("/discord", get(discord::page))
        .route("/developers", get(legal::developers))
        .route("/terms", get(legal::terms))
        .route("/privacy", get(legal::privacy))
        .route("/join", get(join::page))
        .route("/map", get(seo::map))
}

fn files() -> Router<Arc<Site>> {
    Router::new()
        .route("/style.css", get(assets::style))
        .route("/logo.svg", get(assets::logo))
        .route("/favicon.ico", get(assets::favicon))
        .route("/apple-touch-icon.png", get(assets::touch_icon))
        .route("/share.png", get(assets::share))
        .route("/badge.svg", get(badge::state))
        .route("/badge/commands.svg", get(badge::commands))
        .route("/badge/servers.svg", get(badge::servers))
        .route("/robots.txt", get(seo::robots))
        .route("/sitemap.xml", get(seo::sitemap))
        .route("/catalog.atom", get(feeds::catalog))
        .route("/incidents.atom", get(feeds::incidents))
}

fn data() -> Router<Arc<Site>> {
    Router::new()
        .route("/api", get(api::status))
        .route("/api/cli", get(api::cli))
        .route("/api/images", get(api::images))
        .route("/api/hash/{sha256}", get(api::hash))
        .route("/api/changes", get(api::changes))
        .route("/api/incidents", get(api::incidents))
        .route_layer(from_fn(api::open))
}

pub fn router(site: Arc<Site>) -> Router {
    let limit = from_fn_with_state(Arc::clone(&site), visitors::limit);
    Router::new()
        .merge(pages().merge(data()).route_layer(limit))
        .merge(files())
        .route("/ping", get(status::ping))
        .route(
            "/interactions",
            post(interactions::receive).layer(DefaultBodyLimit::max(interactions::LARGEST)),
        )
        .route(
            "/github",
            post(github::receive).layer(DefaultBodyLimit::max(github::LARGEST)),
        )
        .fallback(missing::page)
        .layer(map_response_with_state(Arc::clone(&site), protect))
        .with_state(site)
}

async fn protect(State(site): Shared, mut response: Response) -> Response {
    let headers = response.headers_mut();
    for (name, value) in [
        (header::CONTENT_SECURITY_POLICY, POLICY),
        (header::X_CONTENT_TYPE_OPTIONS, "nosniff"),
        (header::REFERRER_POLICY, "no-referrer"),
    ] {
        headers.insert(name, HeaderValue::from_static(value));
    }
    if !site.indexed {
        headers.insert(
            HeaderName::from_static("x-robots-tag"),
            HeaderValue::from_static("noindex"),
        );
    }
    response
}
