// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

pub(crate) type Link = (&'static str, &'static str);

pub(crate) const MAIN: [Link; 5] = [
    ("/", "Status"),
    ("/cli", "Commands"),
    ("/errors", "Errors"),
    ("/machines", "Machines"),
    ("/catalog", "Catalog"),
];

pub(crate) const SECTIONS: [(&str, &[Link]); 4] = [
    (
        "Service",
        &[
            ("/", "Status"),
            ("/usage", "Usage"),
            ("/incidents", "Incidents"),
            ("/versions", "Versions"),
            ("/join", "Join the server"),
        ],
    ),
    (
        "Reference",
        &[
            ("/cli", "Commands of Bonk"),
            ("/errors", "Error codes"),
            ("/machines", "Simulated machines"),
            ("/discord", "Commands of the bot"),
            ("/catalog", "Catalog changes"),
        ],
    ),
    (
        "Bonk",
        &[
            ("https://bonk-os.app/", "Website"),
            ("https://bonk-os.app/images/", "Systems"),
            ("https://docs.bonk-os.app/", "Documentation"),
            ("https://packages.bonk-os.app/", "Packages"),
            ("https://security.bonk-os.app/", "Security"),
        ],
    ),
    (
        "This site",
        &[
            ("/developers", "API and feeds"),
            ("/terms", "Terms"),
            ("/privacy", "Privacy"),
            ("/map", "All pages"),
        ],
    ),
];

pub(crate) const SHORT: [Link; 4] = [
    ("/discord", "Discord"),
    ("/terms", "Terms"),
    ("/privacy", "Privacy"),
    ("/map", "All pages"),
];

pub(crate) fn items(links: &[Link], current: &str) -> String {
    links
        .iter()
        .map(|(address, label)| {
            let here = if *address == current {
                r#" aria-current="page""#
            } else {
                ""
            };
            format!(r#"<li><a href="{address}"{here}>{label}</a></li>"#)
        })
        .collect()
}
