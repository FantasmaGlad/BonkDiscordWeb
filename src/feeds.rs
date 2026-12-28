// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use std::fmt::Write as _;

use axum::extract::State;
use axum::http::header;
use axum::response::IntoResponse;
use bot_core::{Component, moment};

use crate::incidents::{address, identity, lasted, latest_first};
use crate::page::escape;
use crate::publications::{heading, outline};
use crate::{Shared, Site};

const ENTRIES: usize = 30;

struct Entry {
    id: String,
    address: String,
    title: String,
    updated: u64,
    text: String,
}

fn feed(site: &Site, name: &str, path: &str, page: &str, entries: &[Entry]) -> impl IntoResponse {
    let root = &site.bot.settings.site;
    let started = moment::now().saturating_sub(site.started.elapsed().as_secs());
    let updated = entries.first().map_or(started, |entry| entry.updated);
    let mut feed = format!(
        "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<feed xmlns=\"http://www.w3.org/2005/Atom\">\n<id>{root}{path}</id>\n<title>{name}</title>\n<updated>{}</updated>\n<author><name>Bonk</name></author>\n<link rel=\"self\" href=\"{root}{path}\"/>\n<link href=\"{root}{page}\"/>\n",
        moment::iso(updated)
    );
    for entry in entries {
        let _ = writeln!(
            feed,
            "<entry><id>{root}{}</id><title>{}</title><updated>{}</updated><link href=\"{root}{}\"/><content type=\"text\">{}</content></entry>",
            escape(&entry.id),
            escape(&entry.title),
            moment::iso(entry.updated),
            escape(&entry.address),
            escape(&entry.text)
        );
    }
    feed.push_str("</feed>\n");
    let kind = (header::CONTENT_TYPE, "application/atom+xml; charset=utf-8");
    ([kind, (header::CACHE_CONTROL, "public, max-age=300")], feed)
}

pub(crate) async fn catalog(State(site): Shared) -> impl IntoResponse {
    let history = site.bot.knowledge.history();
    let entries: Vec<Entry> = history
        .iter()
        .rev()
        .take(ENTRIES)
        .map(|publication| {
            let mut text = outline(publication);
            for change in &publication.changes {
                let arch = change.arch.as_deref().unwrap_or_default();
                let _ = write!(text, "\n{}: {} {arch}", heading(change.kind), change.title);
            }
            let address = format!("/catalog/{}", publication.sequence);
            Entry {
                id: address.clone(),
                address,
                title: format!("Catalog of {}", moment::stamp(publication.sequence)),
                updated: publication.sequence,
                text,
            }
        })
        .collect();
    feed(
        &site,
        "Bonk catalog changes",
        "/catalog.atom",
        "/catalog",
        &entries,
    )
    .into_response()
}

pub(crate) async fn incidents(State(site): Shared) -> impl IntoResponse {
    let entries: Vec<Entry> = latest_first(&site)
        .iter()
        .take(ENTRIES)
        .enumerate()
        .map(|(at, incident)| {
            let part = Component::title(&incident.component);
            Entry {
                id: identity(incident),
                address: address(at, incident),
                title: format!("{part}: {}", moment::stamp(incident.started * 60)),
                updated: incident.ended.unwrap_or(incident.started) * 60,
                text: format!("Duration: {}.", lasted(incident)),
            }
        })
        .collect();
    feed(
        &site,
        "Bonk on Discord, incidents",
        "/incidents.atom",
        "/incidents",
        &entries,
    )
    .into_response()
}
