// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use serde::Deserialize;

#[derive(Debug, Default, Deserialize)]
pub(crate) struct Turn {
    #[serde(default)]
    pub(crate) page: Option<usize>,
}

pub(crate) struct Pager {
    base: String,
    pub(crate) number: usize,
    pub(crate) pages: usize,
    size: usize,
}

fn numbered(base: &str, number: usize) -> String {
    if number == 1 {
        base.to_owned()
    } else {
        format!("{base}?page={number}")
    }
}

impl Pager {
    pub(crate) fn new(base: &str, turn: &Turn, items: usize, size: usize) -> Option<Self> {
        let pages = items.div_ceil(size).max(1);
        let number = turn.page.unwrap_or(1);
        (1..=pages).contains(&number).then(|| Self {
            base: base.to_owned(),
            number,
            pages,
            size,
        })
    }

    pub(crate) fn address_of(base: &str, at: usize, size: usize) -> String {
        numbered(base, at / size + 1)
    }

    pub(crate) fn cut<'a, T>(&self, items: &'a [T]) -> &'a [T] {
        let start = ((self.number - 1) * self.size).min(items.len());
        let end = (start + self.size).min(items.len());
        &items[start..end]
    }

    pub(crate) fn path(&self) -> String {
        self.address(self.number)
    }

    pub(crate) fn suffix(&self) -> String {
        if self.number == 1 {
            String::new()
        } else {
            format!(", page {}", self.number)
        }
    }

    pub(crate) fn summary(&self, of_all: &str) -> String {
        if self.number == 1 {
            of_all.to_owned()
        } else {
            format!("{of_all} Page {} of {}.", self.number, self.pages)
        }
    }

    fn address(&self, number: usize) -> String {
        numbered(&self.base, number)
    }

    pub(crate) fn links(&self) -> String {
        if self.pages == 1 {
            return String::new();
        }
        let link = |number: usize, relation: &str, label: &str| {
            if (1..=self.pages).contains(&number) {
                let address = self.address(number);
                format!(r#"<a rel="{relation}" href="{address}">{label}</a>"#)
            } else {
                format!("<span>{label}</span>")
            }
        };
        format!(
            r#"<nav class="pager" aria-label="Pages">{}<span>{} of {}</span>{}</nav>"#,
            link(self.number - 1, "prev", "Previous"),
            self.number,
            self.pages,
            link(self.number + 1, "next", "Next")
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pages_cover_every_item_once() -> Result<(), &'static str> {
        let items: Vec<u8> = (0..7).collect();
        let at = |page| Pager::new("/x", &Turn { page }, items.len(), 3);
        let last = at(Some(3)).ok_or("no page")?;
        assert_eq!(last.cut(&items), [6]);
        assert!(last.links().contains("/x?page=2") && last.links().contains("<span>Next</span>"));
        assert_eq!(last.summary("All."), "All. Page 3 of 3.");
        assert_eq!(at(None).ok_or("no page")?.path(), "/x");
        assert!(at(Some(4)).is_none() && at(Some(0)).is_none());
        assert!(Pager::new("/x", &Turn::default(), 0, 3).is_some());
        Ok(())
    }
}
