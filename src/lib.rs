// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

mod chart;
mod github;
mod interactions;
mod page;
mod pages;
mod reference;
mod status;

use std::sync::Arc;
use std::time::Instant;

use axum::Router;
use axum::extract::{DefaultBodyLimit, State};
use axum::http::{HeaderName, HeaderValue, header};
use axum::response::Response;
use axum::routing::{get, post};
use bot_chat::Bot;

pub use interactions::{PublicKey, PublicKeyError};

const MAX_BODY: usize = 4 << 20;
const POLICY: &str = "default-src 'none'; style-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'";

pub struct Site {
    pub bot: Arc<Bot>,
    pub public_key: PublicKey,
    pub github_secret: Vec<u8>,
    pub indexed: bool,
    pub started: Instant,
    pub version: &'static str,
}

pub fn router(site: Arc<Site>) -> Router {
    Router::new()
        .route("/", get(status::page))
        .route("/ping", get(status::ping))
        .route("/api", get(status::api))
        .route("/api/cli", get(reference::api))
        .route("/cli", get(reference::page))
        .route("/terms", get(pages::terms))
        .route("/privacy", get(pages::privacy))
        .route("/robots.txt", get(pages::robots))
        .route("/style.css", get(pages::style))
        .route("/interactions", post(interactions::receive))
        .route("/github", post(github::receive))
        .fallback(pages::missing)
        .layer(DefaultBodyLimit::max(MAX_BODY))
        .layer(axum::middleware::map_response_with_state(
            Arc::clone(&site),
            protect,
        ))
        .with_state(site)
}

async fn protect(State(site): State<Arc<Site>>, mut response: Response) -> Response {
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
