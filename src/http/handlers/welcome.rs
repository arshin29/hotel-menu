use std::collections::HashSet;

use laravel::inertia::{self, Page, props};
use serde::Serialize;

use crate::http::handlers::menu_items::public_image_url;
use crate::http::handlers::settings::current_settings;
use crate::models::{Category, MenuItem};

#[derive(Serialize)]
struct PublicCategory {
    id: i64,
    name: String,
    slug: String,
    description: Option<String>,
    sort_order: i32,
    menu_items_count: u64,
}

#[derive(Serialize)]
struct PublicMenuItem {
    id: i64,
    category_id: i64,
    category_name: String,
    category_slug: String,
    name: String,
    description: String,
    price_inr: i32,
    image_path: Option<String>,
    image_url: Option<String>,
    is_available: bool,
    sort_order: i32,
}

pub async fn show() -> laravel::Result<Page> {
    let categories = Category::query()
        .filter(Category::is_active.eq(true))
        .with_count(Category::menu_items)
        .order_by(Category::sort_order.asc())
        .order_by(Category::id.asc())
        .get()
        .await?;

    let active_category_ids: HashSet<i64> = categories.iter().map(|category| category.id).collect();

    let category_rows = categories
        .into_iter()
        .map(|category| PublicCategory {
            id: category.id,
            name: category.name,
            slug: category.slug,
            description: category.description,
            sort_order: category.sort_order,
            menu_items_count: category.menu_items.count(),
        })
        .collect::<Vec<_>>();

    let menu_items = MenuItem::query()
        .with(MenuItem::category)
        .order_by(MenuItem::sort_order.asc())
        .order_by(MenuItem::id.asc())
        .get()
        .await?
        .into_iter()
        .filter(|item| active_category_ids.contains(&item.category_id))
        .map(|item| {
            let category_name = item.category.name.clone();
            let category_slug = item.category.slug.clone();
            let image_url = public_image_url(item.image_path.as_deref());
            PublicMenuItem {
                id: item.id,
                category_id: item.category_id,
                category_name,
                category_slug,
                name: item.name,
                description: item.description,
                price_inr: item.price_inr,
                image_path: item.image_path,
                image_url,
                is_available: item.is_available,
                sort_order: item.sort_order,
            }
        })
        .collect::<Vec<_>>();

    let settings = current_settings().await?;

    Ok(inertia::render(
        "Welcome",
        props! {
            laravelVersion => laravel::VERSION,
            categories => category_rows,
            menuItems => menu_items,
            settings,
        },
    ))
}
