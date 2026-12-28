// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use std::fmt::Write as _;
use std::sync::Arc;

use axum::Json;
use axum::extract::{Query, State};
use axum::http::{StatusCode, header};
use axum::response::{Html, IntoResponse};
use bot_catalog::Catalog;
use bot_core::{Component, moment};
use serde::{Deserialize, Serialize};

use crate::chart::{self, PERIODS, Period};
use crate::page::{Page, escape};
use crate::{Shared, Site};

const SUMMARY: &str = "The Bonk Discord bot runs Bonk commands on simulated machines, checks images against the signed catalog and explains error codes.";
const MOST_USED: usize = 11;
const NO_DATA: &str = "no data";

#[derive(Serialize)]
struct Ping {
    status: &'static str,
    version: &'static str,
}

#[derive(Default, Deserialize)]
pub(crate) struct Choice {
    #[serde(default)]
    period: String,
}

impl Site {
    pub(crate) fn status(&self) -> &'static str {
        if self.bot.is_connected() {
            "ok"
        } else {
            "disconnected"
        }
    }

    pub(crate) fn catalog(&self) -> Option<Arc<Catalog>> {
        let catalog = self.bot.knowledge.catalog();
        catalog.is_loaded().then_some(catalog)
    }

    pub(crate) fn works(&self, component: Component) -> Option<bool> {
        let checks = self.bot.checks.read();
        checks.get(&component).map(|check| check.works)
    }
}

pub(crate) async fn ping(State(site): Shared) -> impl IntoResponse {
    let status = site.status();
    let code = if status == "ok" {
        StatusCode::OK
    } else {
        StatusCode::SERVICE_UNAVAILABLE
    };
    let version = site.version;
    (
        code,
        [(header::CACHE_CONTROL, "no-store")],
        Json(Ping { status, version }),
    )
}

pub(crate) fn hundredths(value: u64) -> String {
    format!("{}.{:02} %", value / 100, value % 100)
}

pub(crate) fn grouped(value: u64) -> String {
    let digits = value.to_string();
    let mut shown = String::new();
    for (at, digit) in digits.chars().enumerate() {
        if at > 0 && (digits.len() - at).is_multiple_of(3) {
            shown.push(',');
        }
        shown.push(digit);
    }
    shown
}

fn chosen(choice: &Choice) -> Period {
    let mut known = PERIODS.into_iter();
    known
        .find(|period| period.id == choice.period)
        .unwrap_or(PERIODS[0])
}

fn parts(site: &Site) -> String {
    let mut list = String::from("<ul class=\"parts\" aria-label=\"Parts of the service\">");
    for component in Component::ALL {
        let (class, state) = match site.works(component) {
            Some(true) => ("ok", "OK"),
            Some(false) => ("error", "ERROR"),
            None => ("unknown", "Not checked"),
        };
        let title = Component::title(component.id());
        let _ = write!(
            list,
            "<li class=\"{class}\">{title} <strong>{state}</strong></li>"
        );
    }
    list.push_str("</ul>");
    list
}

fn periods(current: Period) -> String {
    let links: String = PERIODS
        .iter()
        .map(|period| {
            let here = if period.id == current.id {
                " aria-current=\"true\""
            } else {
                ""
            };
            let address = if period.id == PERIODS[0].id {
                "/".to_owned()
            } else {
                format!("/?period={}", period.id)
            };
            format!("<li><a href=\"{address}\"{here}>{}</a></li>", period.title)
        })
        .collect();
    format!("<nav class=\"periods\" aria-label=\"Period\"><ul>{links}</ul></nav>")
}

fn known<T>(value: Option<T>, show: impl Fn(T) -> String) -> String {
    value.map_or_else(|| NO_DATA.to_owned(), show)
}

fn facts(site: &Site) -> String {
    let health = site.bot.store.health();
    let (minute, hour) = (moment::now() / 60, moment::hour_now());
    let answers = health.latency(hour, 50).zip(health.latency(hour, 99));
    let catalog = site.catalog();
    let catalog = catalog.as_deref();
    let rows = [
        ("Servers", grouped(site.bot.servers() as u64)),
        (
            "Commands, all time",
            grouped(site.bot.store.usage().all_time()),
        ),
        (
            "Available, 30 days",
            known(health.availability(minute), hundredths),
        ),
        (
            "Answer time, p50, p99",
            known(answers, |(half, most)| format!("{half} ms, {most} ms")),
        ),
        (
            "Catalog published",
            known(catalog, |c| moment::stamp(c.sequence())),
        ),
        (
            "Images, dead links",
            known(catalog, |c| format!("{}, {}", c.images().len(), c.stale())),
        ),
    ];
    let rows: String = rows
        .iter()
        .map(|(name, value)| format!("<div><dt>{name}</dt><dd>{}</dd></div>", escape(value)))
        .collect();
    format!("<dl class=\"facts\">{rows}</dl>")
}

fn buttons(site: &Site) -> String {
    let settings = &site.bot.settings;
    let join = settings.invite.as_ref().map(|_| "/join".to_owned());
    let known = [
        (
            settings.install_link(),
            "button second",
            "Add to your server",
        ),
        (join, "button", "Join the server"),
    ];
    let shown: String = known
        .into_iter()
        .filter_map(|(address, class, label)| {
            let address = escape(&address?);
            Some(format!(
                "<a class=\"{class}\" href=\"{address}\">{label}</a>"
            ))
        })
        .collect();
    format!("<div class=\"buttons\">{shown}</div>")
}

pub(crate) async fn page(State(site): Shared, Query(choice): Query<Choice>) -> Html<String> {
    let period = chosen(&choice);
    let hour = moment::hour_now();
    let series = site
        .bot
        .store
        .usage()
        .series(hour, period.slots, period.hours);
    let body = format!(
        "<div class=\"bar\">{}{}</div>\n{}\n{}\n{}",
        parts(&site),
        buttons(&site),
        periods(period),
        chart::draw(&series, hour, period),
        facts(&site)
    );
    Page::new("/", "Bonk on Discord", SUMMARY, body).render(&site)
}

pub(crate) async fn usage(State(site): Shared) -> Html<String> {
    let usage = site.bot.store.usage();
    let mut commands: Vec<(&String, &u64)> = usage.totals().iter().collect();
    commands.sort_by(|a, b| b.1.cmp(a.1).then(a.0.cmp(b.0)));
    let rows: String = commands
        .into_iter()
        .take(MOST_USED)
        .map(|(name, runs)| format!("<tr><td>{}</td><td>{runs}</td></tr>", escape(name)))
        .collect();
    let table = if rows.is_empty() {
        String::new()
    } else {
        format!(
            "<table><thead><tr><th>Command</th><th>Uses, all time</th></tr></thead><tbody>{rows}</tbody></table>"
        )
    };
    let since = usage.since().map_or_else(moment::now, |hour| hour * 3600);
    let body = format!(
        "<p>{} {} since {}.</p>{table}",
        grouped(usage.all_time()),
        if usage.all_time() == 1 {
            "command"
        } else {
            "commands"
        },
        moment::day(since)
    );
    let summary =
        "The commands sent to the bot, counted without their authors. The most used come first.";
    Page::new("/usage", "Usage", summary, body).render(&site)
}

pub(crate) async fn versions(State(site): Shared) -> Html<String> {
    let catalog = site.catalog();
    let catalog = catalog.as_deref();
    let started = moment::now().saturating_sub(site.started.elapsed().as_secs());
    let rows = [
        ("Bot", site.version.to_owned()),
        ("Running since", moment::stamp(started)),
        ("SHA-256 of the bot", site.hashes.bot.clone()),
        ("Simulated Bonk", site.bot.knowledge.version.clone()),
        ("SHA-256 of Bonk", site.hashes.bonk.clone()),
        ("Catalog", known(catalog, |c| moment::stamp(c.sequence()))),
        (
            "Catalog valid until",
            known(catalog, |c| moment::stamp(c.expires())),
        ),
    ];
    let rows: String = rows
        .iter()
        .map(|(name, value)| {
            format!(
                "<div><dt>{name}</dt><dd><code>{}</code></dd></div>",
                escape(value)
            )
        })
        .collect();
    let body = format!("<dl class=\"facts wide\">{rows}</dl>");
    let summary = "The running bot, the Bonk program it simulates and the signed catalog it reads.";
    Page::new("/versions", "Versions", summary, body).render(&site)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn thousands_are_grouped() {
        for (value, shown) in [
            (0, "0"),
            (999, "999"),
            (1000, "1,000"),
            (1_234_567, "1,234,567"),
        ] {
            assert_eq!(grouped(value), shown);
        }
    }
}
