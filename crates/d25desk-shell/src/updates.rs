//! When D25Desk last checked and which version it last prompted for. Kept in
//! `HKCU\Software\D25Desk` (which the uninstaller removes), so checks stay
//! daily across restarts and prompts appear only once per release.

use std::time::{Duration, SystemTime, UNIX_EPOCH};

use windows::{
    Win32::System::Registry::{
        HKEY, HKEY_CURRENT_USER, KEY_SET_VALUE, REG_BINARY, REG_OPTION_NON_VOLATILE, REG_QWORD,
        RRF_RT_REG_BINARY, RRF_RT_REG_QWORD, RegCloseKey, RegCreateKeyExW, RegGetValueW,
        RegSetValueExW,
    },
    core::{PCWSTR, w},
};

const D25DESK_KEY: PCWSTR = w!(r"Software\D25Desk");
const LAST_CHECK: PCWSTR = w!("LastUpdateCheck");
const LAST_NOTIFIED: PCWSTR = w!("LastNotifiedUpdate");

/// How long until the next look is due, `every` after the last one: zero if
/// it is due now, or if D25Desk never looked.
#[must_use]
pub fn due_in(every: Duration) -> Duration {
    let Some(last) = last_check() else {
        return Duration::ZERO;
    };
    let now = now_seconds();
    // A clock set back past the last look would postpone it for that long.
    if last > now {
        return Duration::ZERO;
    }
    every.saturating_sub(Duration::from_secs(now - last))
}

/// Records that D25Desk looked for an update now.
pub fn mark_checked() {
    let value = now_seconds().to_le_bytes();
    let mut key = HKEY::default();
    // SAFETY: The key is closed before returning; `value` lives through the call.
    unsafe {
        if RegCreateKeyExW(
            HKEY_CURRENT_USER,
            D25DESK_KEY,
            None,
            None,
            REG_OPTION_NON_VOLATILE,
            KEY_SET_VALUE,
            None,
            &mut key,
            None,
        )
        .is_err()
        {
            return;
        }
        let _ = RegSetValueExW(key, LAST_CHECK, None, REG_QWORD, Some(&value));
        let _ = RegCloseKey(key);
    }
}

/// Whether D25Desk already prompted for this published version.
#[must_use]
pub fn was_notified(version: &str) -> bool {
    if version.len() > 128 {
        return false;
    }
    let mut stored = [0u8; 128];
    let mut size = stored.len() as u32;
    // SAFETY: `stored` is a writable buffer whose size is passed to the API.
    unsafe {
        RegGetValueW(
            HKEY_CURRENT_USER,
            D25DESK_KEY,
            LAST_NOTIFIED,
            RRF_RT_REG_BINARY,
            None,
            Some((&raw mut stored).cast()),
            Some(&mut size),
        )
    }
    .is_ok()
        && stored.get(..size as usize) == Some(version.as_bytes())
}

/// Records the version after showing its update prompt.
pub fn mark_notified(version: &str) -> Result<(), String> {
    let mut key = HKEY::default();
    // SAFETY: The key is closed before returning; `version` lives through the call.
    unsafe {
        let created = RegCreateKeyExW(
            HKEY_CURRENT_USER,
            D25DESK_KEY,
            None,
            None,
            REG_OPTION_NON_VOLATILE,
            KEY_SET_VALUE,
            None,
            &mut key,
            None,
        );
        if created.is_err() {
            return Err(format!("RegCreateKeyExW failed: {created:?}"));
        }
        let written = RegSetValueExW(
            key,
            LAST_NOTIFIED,
            None,
            REG_BINARY,
            Some(version.as_bytes()),
        );
        let closed = RegCloseKey(key);
        if written.is_err() {
            return Err(format!("RegSetValueExW failed: {written:?}"));
        }
        if closed.is_err() {
            return Err(format!("RegCloseKey failed: {closed:?}"));
        }
    }
    Ok(())
}

fn last_check() -> Option<u64> {
    let mut value = 0u64;
    let mut size = size_of::<u64>() as u32;
    // SAFETY: `value` and `size` describe a valid 8-byte buffer.
    unsafe {
        RegGetValueW(
            HKEY_CURRENT_USER,
            D25DESK_KEY,
            LAST_CHECK,
            RRF_RT_REG_QWORD,
            None,
            Some((&raw mut value).cast()),
            Some(&mut size),
        )
    }
    .is_ok()
    .then_some(value)
}

fn now_seconds() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_or(0, |since| since.as_secs())
}
