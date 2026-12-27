// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::http::{HeaderName, header};
use axum::response::IntoResponse;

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
