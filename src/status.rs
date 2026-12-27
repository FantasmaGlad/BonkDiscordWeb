// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use std::collections::BTreeMap;
use std::sync::Arc;

use axum::Json;
use axum::extract::State;
use axum::http::{StatusCode, header};
use axum::response::{Html, IntoResponse};
use bot_chat::hour_now;
const HOURS: usize = 24;
use serde::Serialize;

use crate::{Site, chart, page};

#[derive(Serialize)]
struct Ping {
    status: &'static str,
    version: &'static str,
}

#[derive(Serialize)]
struct Api {
    schema_version: u8,
    status: &'static str,
    version: &'static str,
    bonk: String,
    uptime_seconds: u64,
    images: usize,
    machines: usize,
    commands_total: u64,
    commands_by_name: BTreeMap<String, u64>,
    commands_last_day: Vec<u64>,
}

impl Site {
    fn status(&self) -> &'static str {
        if self.bot.is_connected() {
            "ok"
        } else {
            "disconnected"
        }
    }
}

pub(crate) async fn ping(State(site): State<Arc<Site>>) -> impl IntoResponse {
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

pub(crate) async fn api(State(site): State<Arc<Site>>) -> impl IntoResponse {
    let usage = site.bot.store.usage();
    let body = Api {
        schema_version: 1,
        status: site.status(),
        version: site.version,
        bonk: site.bot.knowledge.version.clone(),
        uptime_seconds: site.started.elapsed().as_secs(),
        images: site.bot.knowledge.catalog().images().len(),
        machines: site.bot.simulator.machines().all().len(),
        commands_total: usage.total(),
        commands_by_name: usage.commands().clone(),
        commands_last_day: usage.series(hour_now(), HOURS, 1),
    };
    ([(header::CACHE_CONTROL, "public, max-age=30")], Json(body))
}

fn uptime(seconds: u64) -> String {
    let (days, hours, minutes) = (seconds / 86_400, seconds / 3600 % 24, seconds / 60 % 60);
    format!("{days} d {hours} h {minutes} min")
}

pub(crate) async fn page(State(site): State<Arc<Site>>) -> Html<String> {
    let usage = site.bot.store.usage();
    let state = if site.bot.is_connected() {
        "Online"
    } else {
        "Disconnected from Discord"
    };
    let body = format!(
        "<dl><dt>State</dt><dd>{state}</dd><dt>Version</dt><dd>{}</dd><dt>Simulated Bonk</dt><dd>{}</dd><dt>Running for</dt><dd>{}</dd></dl>\n<h2>Commands</h2>\n{}",
        site.version,
        page::escape(&site.bot.knowledge.version),
        uptime(site.started.elapsed().as_secs()),
        chart::last_day(&usage.series(hour_now(), HOURS, 1)),
    );
    page::render(
        "Bonk on Discord",
        "The Discord bot of Bonk runs its commands on simulated machines and explains its error codes.",
        &body,
    )
}
