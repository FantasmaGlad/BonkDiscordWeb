// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::State;
use axum::http::{HeaderName, header};
use axum::response::IntoResponse;

use crate::Shared;

type Headers = [(HeaderName, &'static str); 2];

const STYLE: &str = concat!(
    include_str!("../pages/style/base.css"),
    include_str!("../pages/style/parts.css"),
    include_str!("../pages/style/chart.css"),
    include_str!("../pages/style/small.css"),
);
const DAY: &str = "public, max-age=86400";
const YEAR: &str = "public, max-age=31536000, immutable";

fn headers(kind: &'static str, cache: &'static str) -> Headers {
    [(header::CONTENT_TYPE, kind), (header::CACHE_CONTROL, cache)]
}

pub(crate) async fn style() -> impl IntoResponse {
    let kind = "text/css; charset=utf-8";
    (headers(kind, YEAR), STYLE)
}

pub(crate) async fn logo() -> impl IntoResponse {
    let bytes = include_str!("../assets/logo.svg");
    (headers("image/svg+xml", DAY), bytes)
}

pub(crate) async fn favicon() -> impl IntoResponse {
    let bytes = include_bytes!("../assets/favicon.ico").as_slice();
    (headers("image/x-icon", DAY), bytes)
}

pub(crate) async fn touch_icon() -> impl IntoResponse {
    let bytes = include_bytes!("../assets/apple-touch-icon.png").as_slice();
    (headers("image/png", DAY), bytes)
}

pub(crate) async fn share() -> impl IntoResponse {
    let bytes = include_bytes!("../assets/share.png").as_slice();
    (headers("image/png", DAY), bytes)
}

pub(crate) async fn badge(State(site): Shared) -> impl IntoResponse {
    let (state, color) = if site.bot.is_connected() {
        ("online", "#2e7d32")
    } else {
        ("offline", "#b3261e")
    };
    let badge = format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" width="106" height="20" role="img" aria-label="Discord bot: {state}"><title>Discord bot: {state}</title><rect width="56" height="20" fill="#4b2e6f"/><rect x="56" width="50" height="20" fill="{color}"/><g fill="#fff" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11"><text x="28" y="14">Discord</text><text x="81" y="14">{state}</text></g></svg>"##
    );
    (headers("image/svg+xml", "public, max-age=60"), badge)
}
