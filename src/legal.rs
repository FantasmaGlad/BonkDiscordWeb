// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::State;
use axum::response::Html;

use crate::Shared;
use crate::page::Page;
use crate::visitors::{BURST, PER_MINUTE};

pub(crate) async fn terms(State(site): Shared) -> Html<String> {
    let summary = "Conditions of use of the Bonk Discord bot.";
    let body = include_str!("../pages/terms.html").to_owned();
    Page::new("/terms", "Terms of service", summary, body).render(&site)
}

pub(crate) async fn privacy(State(site): Shared) -> Html<String> {
    let summary = "What the Bonk Discord bot reads, and what it keeps.";
    let body = include_str!("../pages/privacy.html").to_owned();
    Page::new("/privacy", "Privacy policy", summary, body).render(&site)
}

pub(crate) async fn developers(State(site): Shared) -> Html<String> {
    let summary = format!(
        "Read-only JSON, Atom feeds and three badges. No key; {BURST} requests at once, then {PER_MINUTE} per minute."
    );
    let body = include_str!("../pages/developers.html").to_owned();
    Page::new("/developers", "API and feeds", &summary, body).render(&site)
}
