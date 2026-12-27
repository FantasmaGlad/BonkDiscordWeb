// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use std::hash::{DefaultHasher, Hash, Hasher};
use std::net::IpAddr;
use std::time::Instant;

use axum::Json;
use axum::extract::{Path, Query, Request, State};
use axum::http::{HeaderMap, StatusCode, header};
use axum::middleware::Next;
use axum::response::{IntoResponse, Response};
use bot_catalog::{Image, Query as Filter, Sum, Verdict};
use bot_chat::{Component, moment};
use bot_simulation::COMMANDS;
use serde::Deserialize;
use serde_json::{Value, json};

use crate::incidents::latest_first;
use crate::{Shared, discord};

const PAGE: usize = 50;
const PUBLICATIONS: usize = 10;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(crate) struct Images {
    system: Option<String>,
    arch: Option<String>,
    #[serde(rename = "type")]
    kind: Option<String>,
    desktop: Option<String>,
    #[serde(rename = "use")]
    usage: Option<String>,
    max_gb: Option<u64>,
    #[serde(default)]
    text: String,
    #[serde(default)]
    page: Option<usize>,
}

#[derive(Deserialize)]
pub(crate) struct At {
    #[serde(default)]
    page: Option<usize>,
}

fn visitor(headers: &HeaderMap) -> u64 {
    let address = headers
        .get("cf-connecting-ip")
        .and_then(|value| value.to_str().ok());
    let address = address.and_then(|text| text.parse::<IpAddr>().ok());
    let mut hasher = DefaultHasher::new();
    address.hash(&mut hasher);
    hasher.finish()
}

pub(crate) async fn limit(State(site): Shared, request: Request, next: Next) -> Response {
    match site
        .visitors
        .admit(visitor(request.headers()), Instant::now())
    {
        Ok(()) => {
            let mut response = next.run(request).await;
            let headers = response.headers_mut();
            headers
                .entry(header::CACHE_CONTROL)
                .or_insert(header::HeaderValue::from_static("public, max-age=60"));
            headers.insert(
                header::ACCESS_CONTROL_ALLOW_ORIGIN,
                header::HeaderValue::from_static("*"),
            );
            response
        }
        Err(wait) => {
            let seconds = (wait.as_secs() + 1).to_string();
            let error = Json(json!({"error": "too many requests"}));
            (
                StatusCode::TOO_MANY_REQUESTS,
                [(header::RETRY_AFTER, seconds)],
                error,
            )
                .into_response()
        }
    }
}

fn refuse(code: StatusCode, why: &str) -> Response {
    (code, Json(json!({"error": why}))).into_response()
}

pub(crate) async fn status(State(site): Shared) -> Json<Value> {
    let usage = site.bot.store.usage();
    let health = site.bot.store.health();
    let hour = moment::hour_now();
    let catalog = site.bot.knowledge.catalog();
    let parts: serde_json::Map<String, Value> = Component::ALL
        .into_iter()
        .map(|part| (part.id().to_owned(), json!(site.works(part))))
        .collect();
    let availability = health.availability(moment::now() / 60);
    Json(json!({
        "schema_version": 3,
        "status": site.status(),
        "version": site.version,
        "bonk": site.bot.knowledge.version,
        "sha256": {"bot": site.hashes.bot, "bonk": site.hashes.bonk},
        "uptime_seconds": site.started.elapsed().as_secs(),
        "parts": parts,
        "availability_hundredths_of_percent": availability,
        "answer_ms": {"median": health.latency(hour, 50), "p99": health.latency(hour, 99)},
        "catalog": {"sequence": catalog.sequence(), "expires": catalog.expires(),
            "images": catalog.images().len(), "stale": catalog.stale()},
        "machines": site.bot.simulator.machines().all().len(),
        "commands_all_time": usage.all_time(),
        "commands_since": usage.since().map(|hour| moment::day(hour * 3600)),
        "commands_by_name": usage.totals(),
        "commands_last_day": usage.series(hour, 24, 1),
    }))
}

pub(crate) async fn cli(State(site): Shared) -> Json<Value> {
    let knowledge = &site.bot.knowledge;
    let refused = COMMANDS.iter().filter_map(|rule| {
        let why = rule.refused?;
        Some(json!({"command": rule.name, "reason": why}))
    });
    let machines = site.bot.simulator.machines().all().iter();
    let machines = machines
        .map(|m| json!({"id": m.id, "title": m.title, "summary": m.summary, "system": m.system}));
    Json(json!({
        "schema_version": 1,
        "bonk": knowledge.version,
        "discord": discord::commands(&site),
        "machines": machines.collect::<Vec<_>>(),
        "commands": knowledge.reference.pages,
        "refused": refused.collect::<Vec<_>>(),
        "errors": knowledge.codes.all(),
    }))
}

fn describe(image: &Image) -> Value {
    let download = image.download.as_ref();
    json!({
        "id": image.id, "system": image.family, "name": image.name, "version": image.version,
        "edition": image.edition, "arch": image.arch, "type": image.kind, "desktop": image.desktop,
        "channel": image.channel, "released": image.released, "usb_boot": image.usb_boot,
        "ram_mb": image.ram_mb, "stale": image.is_stale(), "page": image.page(),
        "url": download.map(|d| &d.url), "sha256": download.map(|d| &d.sha256), "size_bytes": download.map(|d| d.size_bytes),
    })
}

pub(crate) async fn images(State(site): Shared, Query(asked): Query<Images>) -> Response {
    let catalog = site.bot.knowledge.catalog();
    let filter = Filter {
        system: asked.system,
        arch: asked.arch,
        kind: asked.kind,
        desktop: asked.desktop,
        usage: asked.usage,
        max_gb: asked.max_gb,
        text: asked.text,
    };
    let found = catalog.select(&filter);
    let page = asked.page.unwrap_or(1);
    let pages = found.len().div_ceil(PAGE).max(1);
    if !(1..=pages).contains(&page) {
        return refuse(StatusCode::NOT_FOUND, "no such page");
    }
    let shown = found.iter().skip((page - 1) * PAGE).take(PAGE);
    Json(json!({
        "schema_version": 1, "sequence": catalog.sequence(), "count": found.len(), "page": page, "pages": pages,
        "images": shown.map(|image| describe(image)).collect::<Vec<_>>(),
    }))
    .into_response()
}

pub(crate) async fn hash(State(site): Shared, Path(sha256): Path<String>) -> Response {
    if sha256.len() != 64 || !sha256.bytes().all(|byte| byte.is_ascii_hexdigit()) {
        return refuse(
            StatusCode::BAD_REQUEST,
            "64 hexadecimal digits are expected",
        );
    }
    let catalog = site.bot.knowledge.catalog();
    let sum = Sum {
        sha256: sha256.to_ascii_lowercase(),
        name: None,
    };
    let verdict = match catalog.verify(&sum, &site.bot.knowledge.history()) {
        Verdict::Official(image) => json!({"verdict": "official", "image": describe(image)}),
        Verdict::Former { title, sequence } => {
            json!({"verdict": "former", "title": title, "replaced_in": sequence})
        }
        Verdict::Different(_) | Verdict::Unknown => json!({"verdict": "unknown"}),
    };
    let answer = json!({"schema_version": 1, "sequence": catalog.sequence(), "sha256": sum.sha256, "result": verdict});
    Json(answer).into_response()
}

pub(crate) async fn changes(State(site): Shared, Query(at): Query<At>) -> Response {
    let history = site.bot.knowledge.history();
    let page = at.page.unwrap_or(1);
    let pages = history.len().div_ceil(PUBLICATIONS).max(1);
    if !(1..=pages).contains(&page) {
        return refuse(StatusCode::NOT_FOUND, "no such page");
    }
    let latest = history.iter().rev();
    let shown: Vec<_> = latest
        .skip((page - 1) * PUBLICATIONS)
        .take(PUBLICATIONS)
        .collect();
    Json(json!({"schema_version": 1, "page": page, "pages": pages, "publications": shown}))
        .into_response()
}

pub(crate) async fn incidents(State(site): Shared) -> Json<Value> {
    let known = latest_first(&site);
    let shown = known.iter().map(|incident| {
        let ended = incident.ended.map(|minute| moment::iso(minute * 60));
        json!({"part": incident.component, "started": moment::iso(incident.started * 60), "ended": ended})
    });
    Json(json!({"schema_version": 1, "incidents": shown.collect::<Vec<_>>()}))
}
