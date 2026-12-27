// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use std::sync::Arc;

use axum::extract::State;
use axum::http::{StatusCode, header};
use axum::response::{Html, IntoResponse};

use crate::Site;
use crate::page::render;

const CACHED: (header::HeaderName, &str) = (header::CACHE_CONTROL, "public, max-age=3600");

pub(crate) async fn terms() -> Html<String> {
    render(
        "Terms of service",
        "Conditions of use of the Discord bot of Bonk.",
        include_str!("../pages/terms.html"),
    )
}

pub(crate) async fn privacy() -> Html<String> {
    render(
        "Privacy policy",
        "What the Discord bot of Bonk reads, and what it keeps.",
        include_str!("../pages/privacy.html"),
    )
}

pub(crate) async fn missing() -> impl IntoResponse {
    let body = "<p><a href=\"/\">Status</a></p>";
    (
        StatusCode::NOT_FOUND,
        render("Not found", "No page has this address.", body),
    )
}

pub(crate) async fn style() -> impl IntoResponse {
    let kind = (header::CONTENT_TYPE, "text/css; charset=utf-8");
    ([kind, CACHED], include_str!("../pages/style.css"))
}

pub(crate) async fn robots(State(site): State<Arc<Site>>) -> &'static str {
    if site.indexed {
        "User-agent: *\nDisallow: /api\n"
    } else {
        "User-agent: *\nDisallow: /\n"
    }
}
