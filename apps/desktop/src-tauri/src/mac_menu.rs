//! Retitle Tauri's default macOS menu in place, preserving the application,
//! Window and Help roles, system actions, keyboard shortcuts and About metadata.
use tauri::menu::{Menu, MenuItemKind};

const LABELS: &[(&str, &str)] = &[
    ("File", "文件"),
    ("Edit", "编辑"),
    ("View", "显示"),
    ("Window", "窗口"),
    ("Help", "帮助"),
    ("Services", "服务"),
    ("Hide Others", "隐藏其他"),
    ("Close Window", "关闭窗口"),
    ("Undo", "撤销"),
    ("Redo", "重做"),
    ("Cut", "剪切"),
    ("Copy", "拷贝"),
    ("Paste", "粘贴"),
    ("Select All", "全选"),
    ("Toggle Full Screen", "切换全屏幕"),
    ("Minimize", "最小化"),
    ("Zoom", "缩放"),
];

fn caption(current: &str, chinese: bool) -> Option<String> {
    // muda keeps mnemonic markers in its internal label, even on macOS.
    let text = current.replace('&', "");
    for &(en, zh) in LABELS {
        let (from, to) = if chinese { (en, zh) } else { (zh, en) };
        if text == from {
            return Some(to.into());
        }
    }
    // These three commands can include the application's display name.
    for (en, zh) in [("About", "关于"), ("Hide", "隐藏"), ("Quit", "退出")] {
        let (from, to) = if chinese { (en, zh) } else { (zh, en) };
        if let Some(suffix) = current.strip_prefix(from)
            && (suffix.is_empty() || suffix.starts_with(' '))
        {
            return Some(format!("{to}{suffix}"));
        }
    }
    None
}

pub fn translate(menu: &Menu<tauri::Wry>, chinese: bool) -> tauri::Result<()> {
    for top in menu.items()? {
        let MenuItemKind::Submenu(submenu) = top else {
            continue;
        };
        if let Some(title) = caption(&submenu.text()?, chinese) {
            submenu.set_text(title)?;
        }
        for item in submenu.items()? {
            if let MenuItemKind::Predefined(action) = item
                && let Some(title) = caption(&action.text()?, chinese)
            {
                action.set_text(title)?;
            }
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn mac_menu_round_trips_named_and_standard_commands() {
        for &(english, chinese) in LABELS {
            assert_eq!(caption(english, true).as_deref(), Some(chinese));
            assert_eq!(caption(chinese, false).as_deref(), Some(english));
        }
        assert_eq!(caption("C&lose Window", true).as_deref(), Some("关闭窗口"));
        assert_eq!(
            caption("About open-powerz-zh", true).as_deref(),
            Some("关于 open-powerz-zh")
        );
        assert_eq!(
            caption("退出 open-powerz-zh", false).as_deref(),
            Some("Quit open-powerz-zh")
        );
        assert_eq!(caption("open-powerz-zh", true), None);
        assert_eq!(caption("", true), None);
    }
}
