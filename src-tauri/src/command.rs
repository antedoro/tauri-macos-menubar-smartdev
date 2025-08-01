use std::sync::Once;
use tauri::{AppHandle, Manager, image::Image};

use tauri_nspanel::ManagerExt;

use crate::fns::{
    setup_menubar_panel_listeners, swizzle_to_menubar_panel, update_menubar_appearance,
};

static INIT: Once = Once::new();

#[tauri::command]
pub fn init(app_handle: AppHandle) {
    INIT.call_once(|| {
        swizzle_to_menubar_panel(&app_handle);

        update_menubar_appearance(&app_handle);

        setup_menubar_panel_listeners(&app_handle);
    });
}

#[tauri::command]
pub fn show_menubar_panel(app_handle: AppHandle) {
    let panel = app_handle.get_webview_panel("main").unwrap();

    panel.show();
}

#[tauri::command]
pub fn set_tray_title(app_handle: AppHandle, title: &str) {
    if let Some(tray) = app_handle.tray_by_id("tray") {
        let icon = Image::from_bytes(include_bytes!("../icons/icon.png")).unwrap();
        let _ = tray.set_icon(Some(icon));
        let _ = tray.set_title(Some(title));
    }
}


