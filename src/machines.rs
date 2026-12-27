// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::{Path, State};
use axum::response::{Html, IntoResponse, Response};

use crate::Shared;
use crate::commands::play;
use crate::missing::missing;
use crate::page::{Page, escape};

const SUMMARY: &str = "The simulated computers that run the commands sent to the bot. No real disk is read or written.";

pub(crate) async fn index(State(site): Shared) -> Html<String> {
    let rows: String = site
        .bot
        .simulator
        .machines()
        .all()
        .iter()
        .map(|machine| {
            format!(
                "<li><a href=\"/machines/{}\">{}</a><span>{}</span></li>",
                escape(&machine.id),
                escape(&machine.title),
                escape(&machine.summary)
            )
        })
        .collect();
    let files: Vec<String> = site
        .bot
        .simulator
        .sandbox()
        .sample_names()
        .map(|name| format!("<code>{}</code>", escape(name)))
        .collect();
    let body = format!(
        "<ul class=\"rows\">{rows}</ul><p class=\"note\">Files on each machine: {}.</p>",
        files.join(", ")
    );
    Page::new("/machines", "Simulated machines", SUMMARY, body).render(&site)
}

pub(crate) async fn one(State(site): Shared, Path(id): Path<String>) -> Response {
    let Some(machine) = site.bot.simulator.machines().find(&id) else {
        return missing(&site);
    };
    let body = play(&site, &machine.id, "bonk list --all").await;
    let summary = format!(
        "A simulated machine of the Bonk Discord bot: {}.",
        machine.summary
    );
    let page = Page::new(format!("/machines/{id}"), &machine.title, &summary, body);
    page.under("/machines", "Simulated machines")
        .render(&site)
        .into_response()
}
