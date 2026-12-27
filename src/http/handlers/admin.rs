use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::http::handlers::menu_items::public_image_url;
use crate::http::handlers::settings::current_settings;
use crate::models::{Category, MenuItem, User};

#[derive(Serialize)]
struct RecentMenuItemRow {
    id: i64,
    name: String,
    category_name: String,
    price_inr: i32,
    is_available: bool,
    image_url: Option<String>,
}

#[laravel::auth::page(home)]
pub async fn dashboard(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let categories_count = Category::query().count().await?;
    let active_categories_count = Category::query()
        .filter(Category::is_active.eq(true))
        .count()
        .await?;
    let menu_items_count = MenuItem::query().count().await?;
    let available_items_count = MenuItem::query()
        .filter(MenuItem::is_available.eq(true))
        .count()
        .await?;

    let recent_items = MenuItem::query()
        .with(MenuItem::category)
        .order_by(MenuItem::updated_at.desc())
        .order_by(MenuItem::id.desc())
        .limit(5)
        .get()
        .await?
        .into_iter()
        .map(|item| {
            let category_name = item.category.name.clone();
            let image_url = public_image_url(item.image_path.as_deref());
            RecentMenuItemRow {
                id: item.id,
                name: item.name,
                category_name,
                price_inr: item.price_inr,
                is_available: item.is_available,
                image_url,
            }
        })
        .collect::<Vec<_>>();

    Ok(inertia::render(
        "admin/Dashboard",
        props! {
            userName => &user.name,
            userEmail => &user.email,
            categoriesCount => categories_count,
            activeCategoriesCount => active_categories_count,
            menuItemsCount => menu_items_count,
            availableItemsCount => available_items_count,
            recentItems => recent_items,
        },
    ))
}

pub async fn qr_code(Authenticated(_user): Authenticated<User>) -> laravel::Result<Page> {
    let settings = current_settings().await?;

    Ok(inertia::render("admin/QrCode", props! { settings }))
}
