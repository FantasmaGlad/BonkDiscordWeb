// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::State;
use axum::response::Html;

use crate::Shared;
use crate::page::Page;

pub(crate) async fn terms(State(site): Shared) -> Html<String> {
    let summary = "Conditions of use of the Discord bot of Bonk. Effective from 2026-12-27.";
    let body = include_str!("../pages/terms.html").to_owned();
    Page::new("/terms", "Terms of service", summary, body).render(&site)
}

pub(crate) async fn privacy(State(site): Shared) -> Html<String> {
    let summary =
        "What the Discord bot of Bonk reads, and what it keeps. Effective from 2026-12-27.";
    let body = include_str!("../pages/privacy.html").to_owned();
    Page::new("/privacy", "Privacy policy", summary, body).render(&site)
}

pub(crate) async fn developers(State(site): Shared) -> Html<String> {
    let summary = "Read-only JSON, Atom feeds and a status badge. No key; 60 requests at once, then one per second.";
    let body = include_str!("../pages/developers.html").to_owned();
    Page::new("/developers", "API and feeds", summary, body).render(&site)
}
