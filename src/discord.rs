// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::{Query, State};
use axum::response::{IntoResponse, Response};
use bot_chat::{ChatCommand, listing};

use crate::missing::missing;
use crate::page::{Page, escape};
use crate::pager::{Pager, Turn};
use crate::{Shared, Site};

const SIZE: usize = 7;
const SUMMARY: &str = "What the bot of Bonk answers on Discord. On a message, its menu Apps runs the commands, explains the codes and checks the hashes it holds.";

pub(crate) fn commands(site: &Site) -> Vec<ChatCommand> {
    listing(site.bot.simulator.machines(), &site.bot.knowledge.install)
}

pub(crate) async fn page(State(site): Shared, Query(turn): Query<Turn>) -> Response {
    let commands = commands(&site);
    let Some(pager) = Pager::new("/discord", &turn, commands.len(), SIZE) else {
        return missing(&site);
    };
    let rows: String = pager
        .cut(&commands)
        .iter()
        .map(|command| {
            let options: Vec<&str> = command
                .options
                .iter()
                .map(|(name, _)| name.as_str())
                .collect();
            format!(
                "<li><strong><code>/{} {}</code></strong><span>{}</span></li>",
                escape(&command.name),
                escape(&options.join(" ")),
                escape(&command.summary)
            )
        })
        .collect();
    let body = format!("<ul class=\"rows\">{rows}</ul>{}", pager.links());
    let title = format!("Commands of the bot{}", pager.suffix());
    Page::new(pager.path(), &title, SUMMARY, body)
        .render(&site)
        .into_response()
}
