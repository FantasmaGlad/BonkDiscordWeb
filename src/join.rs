// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::State;
use axum::response::{IntoResponse, Response};

use crate::Shared;
use crate::page::{Page, escape};

const SUMMARY: &str = "The Discord server of Bonk: help with a drive that does not boot, changes of the signed catalog, releases, and a bot that runs Bonk commands on simulated machines.";

pub(crate) async fn page(State(site): Shared) -> Response {
    let title = "Join the Bonk server";
    let Some(invite) = &site.bot.settings.invite else {
        let body = "<p>No invitation is configured.</p>".to_owned();
        let page = Page::new("/join", title, SUMMARY, body).unlisted();
        return page.render(&site).into_response();
    };
    let body = format!(
        "<p><a class=\"button\" href=\"{0}\">Open Discord</a></p><p class=\"note\">Invitation: <code>{0}</code></p>",
        escape(invite)
    );
    Page::new("/join", title, SUMMARY, body)
        .render(&site)
        .into_response()
}
