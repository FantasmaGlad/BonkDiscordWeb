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
const SUMMARY: &str = "The commands of the Bonk Discord bot. On a message, the menu Apps runs its commands, explains its error codes or checks its hashes.";

pub(crate) fn commands(site: &Site) -> Vec<ChatCommand> {
    let bot = &site.bot;
    listing(
        bot.simulator.machines(),
        &bot.knowledge.setup,
        &bot.settings,
    )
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
    let title = format!("Bot commands{}", pager.suffix());
    Page::new(pager.path(), &title, &pager.summary(SUMMARY), body)
        .render(&site)
        .into_response()
}
