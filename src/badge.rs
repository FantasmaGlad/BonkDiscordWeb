// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::State;
use axum::http::header;
use axum::response::IntoResponse;

use crate::Shared;
use crate::status::grouped;

const LABEL: &str = "#4b2e6f";
const GOOD: &str = "#2e7d32";
const BAD: &str = "#b3261e";
const PLAIN: &str = "#5e5966";
const LETTER: usize = 7;
const MARGIN: usize = 12;

fn width(text: &str) -> usize {
    text.len() * LETTER + MARGIN
}

fn draw(label: &str, value: &str, color: &str) -> impl IntoResponse + use<> {
    let (left, right) = (width(label), width(value));
    let whole = left + right;
    let (first, second) = (left / 2, left + right / 2);
    let badge = format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" width="{whole}" height="20" role="img" aria-label="{label}: {value}"><title>{label}: {value}</title><rect width="{left}" height="20" fill="{LABEL}"/><rect x="{left}" width="{right}" height="20" fill="{color}"/><g fill="#fff" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11"><text x="{first}" y="14">{label}</text><text x="{second}" y="14">{value}</text></g></svg>"##
    );
    let kind = (header::CONTENT_TYPE, "image/svg+xml");
    ([kind, (header::CACHE_CONTROL, "public, max-age=60")], badge)
}

pub(crate) async fn state(State(site): Shared) -> impl IntoResponse {
    if site.bot.is_connected() {
        draw("Bot", "active", GOOD)
    } else {
        draw("Bot", "offline", BAD)
    }
}

pub(crate) async fn commands(State(site): Shared) -> impl IntoResponse {
    let runs = site.bot.store.usage().all_time();
    draw("Commands", &grouped(runs), PLAIN)
}

pub(crate) async fn servers(State(site): Shared) -> impl IntoResponse {
    draw("Servers", &grouped(site.bot.servers() as u64), PLAIN)
}
