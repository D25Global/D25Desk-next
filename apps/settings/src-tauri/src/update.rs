use std::time::Duration;

use d25desk_config::Language;
use d25desk_shell::launcher;
use reqwest::{StatusCode, blocking::Client, redirect::Policy};
use semver::Version;
use serde::Deserialize;
use windows::{
    Win32::UI::WindowsAndMessaging::{
        IDYES, MB_DEFBUTTON2, MB_ICONINFORMATION, MB_SETFOREGROUND, MB_YESNO, MessageBoxW,
    },
    core::HSTRING,
};

const RELEASE_API: &str = "https://api.github.com/repos/D25Global/D25Desk-next/releases/latest";
const RELEASE_PAGE: &str = "https://github.com/D25Global/D25Desk-next/releases";

#[derive(Deserialize)]
struct LatestRelease {
    tag_name: String,
}

pub fn check_and_prompt() -> Result<(), String> {
    let config = d25desk_config::load(&d25desk_config::default_path())
        .map_err(|error| error.to_string())?
        .unwrap_or_default();
    if !config.check_updates {
        return Ok(());
    }

    let Some(release) = latest_release()? else {
        return Ok(());
    };
    if !is_newer_release(env!("CARGO_PKG_VERSION"), &release.tag_name)? {
        return Ok(());
    }
    if d25desk_shell::updates::was_notified(&release.tag_name) {
        return Ok(());
    }

    let (title, message) = prompt_texts(config.language, &release.tag_name)?;
    let answer = unsafe {
        MessageBoxW(
            None,
            &HSTRING::from(message),
            &HSTRING::from(title),
            MB_YESNO | MB_ICONINFORMATION | MB_DEFBUTTON2 | MB_SETFOREGROUND,
        )
    };
    if let Err(error) = d25desk_shell::updates::mark_notified(&release.tag_name) {
        d25desk_shell::log::line(&format!("record update prompt: {error}"));
    }
    if answer == IDYES {
        launcher::open(RELEASE_PAGE).map_err(|error| error.to_string())?;
    }
    Ok(())
}

fn latest_release() -> Result<Option<LatestRelease>, String> {
    let client = Client::builder()
        .https_only(true)
        .redirect(Policy::none())
        .connect_timeout(Duration::from_secs(5))
        .timeout(Duration::from_secs(10))
        .user_agent(concat!("D25Desk/", env!("CARGO_PKG_VERSION")))
        .build()
        .map_err(|error| error.to_string())?;
    let response = client
        .get(RELEASE_API)
        .header(reqwest::header::ACCEPT, "application/vnd.github+json")
        .send()
        .map_err(|error| error.to_string())?;
    if response.status() == StatusCode::NOT_FOUND {
        return Ok(None);
    }
    if response.status() != StatusCode::OK {
        return Err(format!("GitHub returned {}", response.status()));
    }
    let body = response.text().map_err(|error| error.to_string())?;
    serde_json::from_str(&body)
        .map(Some)
        .map_err(|error| format!("invalid latest-release response: {error}"))
}

fn is_newer_release(current: &str, tag: &str) -> Result<bool, String> {
    let current = Version::parse(current).map_err(|error| error.to_string())?;
    let tag = tag.strip_prefix('v').unwrap_or(tag);
    if tag.len() > 128 {
        return Err("release tag is too long".into());
    }
    let latest = Version::parse(tag).map_err(|error| format!("invalid release tag: {error}"))?;
    Ok(latest > current)
}

fn prompt_texts(language: Language, version: &str) -> Result<(String, String), String> {
    let locale = match language {
        Language::Es => "es".to_owned(),
        Language::En => "en".to_owned(),
        Language::Fr => "fr".to_owned(),
        Language::Zh => "zh".to_owned(),
        Language::Hi => "hi".to_owned(),
        Language::Ar => "ar".to_owned(),
        Language::Bn => "bn".to_owned(),
        Language::Pt => "pt".to_owned(),
        Language::Ru => "ru".to_owned(),
        Language::Ko => "ko".to_owned(),
        Language::Fa => "fa".to_owned(),
        Language::De => "de".to_owned(),
        Language::Ja => "ja".to_owned(),
        Language::Auto => {
            let system = d25desk_shell::system::user_locale().unwrap_or_default();
            let primary = system
                .split(['-', '_'])
                .next()
                .unwrap_or("")
                .to_ascii_lowercase();
            match primary.as_str() {
                "es" | "en" | "fr" | "zh" | "hi" | "ar" | "bn" | "pt" | "ru" | "ko" | "fa"
                | "de" | "ja" => primary,
                _ => "en".to_owned(),
            }
        }
    };
    let source = match locale.as_str() {
        "es" => include_str!("../../src/i18n/es.json"),
        "fr" => include_str!("../../src/i18n/fr.json"),
        "zh" => include_str!("../../src/i18n/zh.json"),
        "hi" => include_str!("../../src/i18n/hi.json"),
        "ar" => include_str!("../../src/i18n/ar.json"),
        "bn" => include_str!("../../src/i18n/bn.json"),
        "pt" => include_str!("../../src/i18n/pt.json"),
        "ru" => include_str!("../../src/i18n/ru.json"),
        "ko" => include_str!("../../src/i18n/ko.json"),
        "fa" => include_str!("../../src/i18n/fa.json"),
        "de" => include_str!("../../src/i18n/de.json"),
        "ja" => include_str!("../../src/i18n/ja.json"),
        _ => include_str!("../../src/i18n/en.json"),
    };
    let dictionary: serde_json::Value =
        serde_json::from_str(source).map_err(|error| error.to_string())?;
    let text = |key| {
        dictionary
            .get(key)
            .and_then(serde_json::Value::as_str)
            .map(str::to_owned)
            .ok_or_else(|| format!("missing {key} translation for {locale}"))
    };
    Ok((
        text("updatesPromptTitle")?,
        text("updatesPromptMessage")?.replace("{version}", version),
    ))
}

#[cfg(test)]
mod tests {
    use super::{is_newer_release, prompt_texts};
    use d25desk_config::Language;

    #[test]
    fn compares_release_tags_as_semantic_versions() {
        assert_eq!(is_newer_release("0.1.44", "v0.1.45"), Ok(true));
        assert_eq!(is_newer_release("0.1.45", "v0.1.45"), Ok(false));
        assert_eq!(is_newer_release("0.1.46", "v0.1.45"), Ok(false));
    }

    #[test]
    fn rejects_non_semver_release_tags() {
        assert!(is_newer_release("0.1.44", "latest").is_err());
    }

    #[test]
    fn update_prompt_translations_cover_every_supported_language() {
        for language in [
            Language::En,
            Language::Es,
            Language::Fr,
            Language::Zh,
            Language::Hi,
            Language::Ar,
            Language::Bn,
            Language::Pt,
            Language::Ru,
            Language::Ko,
            Language::Fa,
            Language::De,
            Language::Ja,
        ] {
            let prompt = prompt_texts(language, "v0.1.45").map(|(title, message)| {
                !title.is_empty() && message.contains("v0.1.45") && !message.contains("{version}")
            });
            assert_eq!(prompt, Ok(true));
        }
    }
}
