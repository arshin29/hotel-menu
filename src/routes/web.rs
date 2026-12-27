use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{admin, auth, categories, menu_items, settings, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::logout);
        route.get("/admin", admin::dashboard);
        route.get("/admin/qr-code", admin::qr_code);
        route.get("/admin/settings", settings::edit);
        route.put("/admin/settings", settings::update);
        route.get("/admin/categories", categories::index);
        route.post("/admin/categories", categories::store);
        route.put("/admin/categories/{category}", categories::update);
        route.delete("/admin/categories/{category}", categories::destroy);
        route.get("/admin/menu-items", menu_items::index);
        route.post("/admin/menu-items", menu_items::store);
        route.put("/admin/menu-items/{menu_item}", menu_items::update);
        route.patch("/admin/menu-items/{menu_item}/availability", menu_items::toggle_availability);
        route.delete("/admin/menu-items/{menu_item}", menu_items::destroy);
    });

    route.fallback(async || laravel::abort(404));
}
