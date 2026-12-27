// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::{Path, Query, State};
use axum::response::{IntoResponse, Response};

use crate::Shared;
use crate::missing::missing;
use crate::page::{Page, escape, marked};
use crate::pager::{Pager, Turn};

const SIZE: usize = 10;
const MANY_CAUSES: usize = 4;
const SUMMARY: &str =
    "The error codes of Bonk, with their causes, their exit codes and what to do.";

pub(crate) async fn index(State(site): Shared, Query(turn): Query<Turn>) -> Response {
    let codes = site.bot.knowledge.codes.all();
    let Some(pager) = Pager::new("/errors", &turn, codes.len(), SIZE) else {
        return missing(&site);
    };
    let rows: String = pager
        .cut(codes)
        .iter()
        .map(|code| {
            format!(
                "<li><a href=\"/errors/{0}\"><code>{0}</code> {1}</a></li>",
                escape(&code.code),
                marked(&code.title)
            )
        })
        .collect();
    let body = format!("<ul class=\"rows\">{rows}</ul>{}", pager.links());
    let title = format!("Error codes{}", pager.suffix());
    Page::new(pager.path(), &title, &pager.summary(SUMMARY), body)
        .render(&site)
        .into_response()
}

pub(crate) async fn one(State(site): Shared, Path(name): Path<String>) -> Response {
    let mut codes = site.bot.knowledge.codes.all().iter();
    let Some(code) = codes.find(|known| known.code == name) else {
        return missing(&site);
    };
    let causes: String = code
        .causes
        .iter()
        .map(|cause| format!("<li>{}</li>", marked(cause)))
        .collect();
    let remedy = marked(&code.remedy);
    let advice = if code.causes.len() > MANY_CAUSES {
        format!(
            "<h2 class=\"hidden\">Causes and remedy</h2><div class=\"parts-of-text\"><details name=\"part\" open><summary>What to do</summary><p>{remedy}</p></details><details name=\"part\"><summary>Likely causes</summary><ul class=\"points\">{causes}</ul></details></div>"
        )
    } else {
        format!(
            "<h2>Likely causes</h2><ul class=\"points\">{causes}</ul><h2>What to do</h2><p>{remedy}</p>"
        )
    };
    let body = format!(
        "{advice}<p class=\"note\">Exit code {}. In a terminal: <code>bonk explain {}</code>.</p>",
        code.exit_code,
        escape(&code.code)
    );
    let title = format!("{}: {}", code.code, code.title);
    let summary = format!(
        "Bonk error {}, exit code {}: {}.",
        code.code, code.exit_code, code.title
    );
    let page = Page::new(format!("/errors/{name}"), &title, &summary, body);
    page.under("/errors", "Error codes")
        .render(&site)
        .into_response()
}
