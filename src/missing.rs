// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::State;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};

use crate::page::Page;
use crate::{Shared, Site};

pub(crate) fn missing(site: &Site) -> Response {
    let body = "<p><a href=\"/map\">All pages</a></p>".to_owned();
    let page = Page::new("/404", "Not found", "No page has this address.", body).unlisted();
    (StatusCode::NOT_FOUND, page.render(site)).into_response()
}

pub(crate) async fn page(State(site): Shared) -> Response {
    missing(&site)
}
