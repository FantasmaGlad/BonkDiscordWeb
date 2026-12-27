// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use std::collections::BTreeMap;

use axum::extract::{Path, Query, State};
use axum::response::{IntoResponse, Response};
use bot_catalog::{Change, ChangeKind, Publication};
use bot_chat::moment;

use crate::Shared;
use crate::missing::missing;
use crate::page::{Page, escape};
use crate::pager::{Pager, Turn};

const PUBLICATIONS: usize = 8;
const CHANGES: usize = 5;
const SUMMARY: &str = "The publications of the signed Bonk catalog that changed a version, a link, a hash or a system, latest first.";

pub(crate) fn heading(kind: ChangeKind) -> &'static str {
    let mut known = ChangeKind::ALL.iter();
    known
        .find(|(found, _)| *found == kind)
        .map_or("Changes", |(_, heading)| heading)
}

pub(crate) fn outline(publication: &Publication) -> String {
    let mut counts: BTreeMap<ChangeKind, usize> = BTreeMap::new();
    for change in &publication.changes {
        *counts.entry(change.kind).or_default() += 1;
    }
    let parts: Vec<String> = counts
        .into_iter()
        .map(|(kind, count)| format!("{}: {count}", heading(kind)))
        .collect();
    parts.join("; ")
}

pub(crate) async fn list(State(site): Shared, Query(turn): Query<Turn>) -> Response {
    let history = site.bot.knowledge.history();
    let latest: Vec<&Publication> = history.iter().rev().collect();
    let Some(pager) = Pager::new("/catalog", &turn, latest.len(), PUBLICATIONS) else {
        return missing(&site);
    };
    let rows: String = pager
        .cut(&latest)
        .iter()
        .map(|publication| {
            format!(
                "<li><a href=\"/catalog/{}\">{}</a><span>{}</span></li>",
                publication.sequence,
                moment::stamp(publication.sequence),
                outline(publication)
            )
        })
        .collect();
    let body = if rows.is_empty() {
        "<p>No change is recorded. The images are on <a href=\"https://bonk-os.app/images/\">bonk-os.app</a>.</p>".to_owned()
    } else {
        format!("<ul class=\"rows\">{rows}</ul>{}", pager.links())
    };
    let title = format!("Catalog changes{}", pager.suffix());
    Page::new(pager.path(), &title, &pager.summary(SUMMARY), body)
        .render(&site)
        .into_response()
}

fn row(change: &Change) -> String {
    let title = escape(&change.title);
    let name = match &change.url {
        Some(url) => format!("<a href=\"{}\" rel=\"nofollow\">{title}</a>", escape(url)),
        None => title,
    };
    let arch = change.arch.as_deref().unwrap_or("every architecture");
    let detail = match (change.kind, &change.before, &change.after) {
        (ChangeKind::Version | ChangeKind::Channel, Some(before), Some(after)) => {
            format!(", from {before} to {after}").replace('_', " ")
        }
        _ => String::new(),
    };
    let hash = change.sha256.as_ref().map_or_else(String::new, |hash| {
        format!("<code title=\"SHA-256\">{}</code>", escape(hash))
    });
    format!(
        "<li><strong>{name}</strong><span>{}, {}{}</span>{hash}</li>",
        heading(change.kind),
        escape(arch),
        escape(&detail)
    )
}

pub(crate) async fn one(
    State(site): Shared,
    Path(sequence): Path<u64>,
    Query(turn): Query<Turn>,
) -> Response {
    let history = site.bot.knowledge.history();
    let Some(publication) = history.iter().find(|known| known.sequence == sequence) else {
        return missing(&site);
    };
    let base = format!("/catalog/{sequence}");
    let changes = &publication.changes;
    let Some(pager) = Pager::new(&base, &turn, changes.len(), CHANGES) else {
        return missing(&site);
    };
    let rows: String = pager.cut(changes).iter().map(row).collect();
    let body = format!("<ul class=\"rows\">{rows}</ul>{}", pager.links());
    let title = format!("Catalog of {}{}", moment::stamp(sequence), pager.suffix());
    let page = Page::new(
        pager.path(),
        &title,
        &pager.summary(&format!("{}.", outline(publication))),
        body,
    );
    page.under("/catalog", "Catalog changes")
        .render(&site)
        .into_response()
}
