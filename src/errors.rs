// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::{Path, Query, State};
use axum::response::{IntoResponse, Response};

use crate::Shared;
use crate::missing::missing;
use crate::page::{Page, escape};
use crate::pager::{Pager, Turn};

const SIZE: usize = 10;
const MANY_CAUSES: usize = 4;
const SUMMARY: &str = "Every error code of Bonk, with its causes, its exit code and what to do.";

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
                escape(&code.title)
            )
        })
        .collect();
    let body = format!("<ul class=\"rows\">{rows}</ul>{}", pager.links());
    let title = format!("Error codes{}", pager.suffix());
    Page::new(pager.path(), &title, SUMMARY, body)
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
        .map(|cause| format!("<li>{}</li>", escape(cause)))
        .collect();
    let remedy = escape(&code.remedy).replace('`', "");
    let advice = if code.causes.len() > MANY_CAUSES {
        format!(
            "<div class=\"parts-of-text\"><details name=\"part\" open><summary>What to do</summary><p>{remedy}</p></details><details name=\"part\"><summary>Likely causes</summary><ul class=\"points\">{causes}</ul></details></div>"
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
        "Error {} of Bonk: {}.",
        code.code,
        code.title.to_lowercase()
    );
    let page = Page::new(format!("/errors/{name}"), &title, &summary, body);
    page.under("/errors", "Error codes")
        .render(&site)
        .into_response()
}
