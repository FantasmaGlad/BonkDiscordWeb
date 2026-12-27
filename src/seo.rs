// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use std::fmt::Write as _;

use axum::extract::State;
use axum::http::{HeaderName, header};
use axum::response::{Html, IntoResponse};
use bot_chat::moment;

use crate::commands::{has_example, slug};
use crate::links::{SECTIONS, items};
use crate::page::Page;
use crate::{Shared, Site};

const HOUR: (HeaderName, &str) = (header::CACHE_CONTROL, "public, max-age=3600");

pub(crate) async fn robots(State(site): Shared) -> impl IntoResponse {
    let rules = if site.indexed {
        let root = &site.bot.settings.site;
        format!(
            "User-agent: *\nAllow: /\nDisallow: /interactions\nDisallow: /github\n\nSitemap: {root}/sitemap.xml\n"
        )
    } else {
        "User-agent: *\nDisallow: /\n".to_owned()
    };
    ([HOUR], rules)
}

fn addresses(site: &Site) -> Vec<(String, Option<u64>)> {
    let known = SECTIONS.iter().flat_map(|(_, links)| links.iter());
    let own = known
        .map(|(address, _)| *address)
        .filter(|a| a.starts_with('/'))
        .filter(|a| *a != "/join" || site.bot.settings.invite.is_some())
        .filter(|a| *a != "/incidents" || !site.bot.store.health().incidents().is_empty());
    let mut addresses: Vec<(String, Option<u64>)> =
        own.map(|address| (address.to_owned(), None)).collect();
    let knowledge = &site.bot.knowledge;
    let pages = knowledge.reference.pages.iter();
    let commands = pages.filter(|page| has_example(site, &page.command));
    addresses.extend(commands.map(|page| (format!("/cli/{}", slug(&page.command)), None)));
    let codes = knowledge.codes.all().iter();
    addresses.extend(codes.map(|code| (format!("/errors/{}", code.code), None)));
    let machines = site.bot.simulator.machines().all().iter();
    addresses.extend(machines.map(|machine| (format!("/machines/{}", machine.id), None)));
    for publication in knowledge.history().iter().rev() {
        let sequence = publication.sequence;
        addresses.push((format!("/catalog/{sequence}"), Some(sequence)));
    }
    addresses
}

pub(crate) async fn sitemap(State(site): Shared) -> impl IntoResponse {
    let root = &site.bot.settings.site;
    let mut list = String::from(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n",
    );
    for (address, changed) in addresses(&site) {
        let changed = changed.map_or_else(String::new, |at| {
            format!("<lastmod>{}</lastmod>", moment::iso(at))
        });
        let _ = writeln!(list, "  <url><loc>{root}{address}</loc>{changed}</url>");
    }
    list.push_str("</urlset>\n");
    (
        [
            (header::CONTENT_TYPE, "application/xml; charset=utf-8"),
            HOUR,
        ],
        list,
    )
}

pub(crate) async fn map(State(site): Shared) -> Html<String> {
    let columns: String = SECTIONS
        .iter()
        .map(|(title, links)| {
            format!(
                "<div><h2>{title}</h2><ul>{}</ul></div>",
                items(links, "/map")
            )
        })
        .collect();
    let body = format!("<div class=\"columns map\">{columns}</div>");
    let summary = "The sections of this site, and the other Bonk sites.";
    Page::new("/map", "All pages", summary, body).render(&site)
}
