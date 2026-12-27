use laravel::http::UploadedFile;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::storage;
use serde::Serialize;

use crate::models::{Category, MenuItem, User};

const MENU_ITEMS_DIR: &str = "menu-items";
const MENU_ITEMS_PER_PAGE: u64 = 10;

#[derive(Serialize)]
struct MenuItemRow {
    id: i64,
    category_id: i64,
    category_name: String,
    name: String,
    description: String,
    price_inr: i32,
    image_path: Option<String>,
    image_url: Option<String>,
    is_available: bool,
    sort_order: i32,
}

#[derive(Serialize)]
struct CategoryOption {
    id: i64,
    name: String,
    is_active: bool,
}

#[derive(Serialize)]
struct ActiveFilters {
    search: String,
    category: Option<i64>,
    availability: String,
    sort: String,
}

#[derive(Serialize)]
struct PaginationMeta {
    current_page: u64,
    last_page: u64,
    per_page: u64,
    total: u64,
    from: u64,
    to: u64,
    has_more_pages: bool,
    previous_page_url: Option<String>,
    next_page_url: Option<String>,
}

#[laravel::query]
pub struct MenuItemFilters {
    pub search: Option<String>,
    pub category: Option<i64>,
    pub availability: Option<String>,
    pub sort: Option<String>,
}

#[laravel::input(fills = MenuItem)]
#[validate(authenticated)]
pub struct MenuItemInput {
    #[validate(required, exists(Category::id))]
    pub category_id: i64,
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required)]
    pub description: String,
    #[validate(required, min_value(1))]
    pub price_inr: i32,
    #[fill(skip)]
    #[validate(mimes("jpeg", "jpg", "png", "webp"), max_kilobytes(5120))]
    pub image: Option<UploadedFile>,
    #[fill(skip)]
    #[validate(url, max_length(2048))]
    pub image_url: Option<String>,
    #[serde(default)]
    pub is_available: bool,
    #[serde(default)]
    #[validate(min_value(0))]
    pub sort_order: i32,
}

pub fn public_image_url(image_path: Option<&str>) -> Option<String> {
    let path = image_path?.trim();
    if path.is_empty() {
        return None;
    }
    if path.starts_with("http://") || path.starts_with("https://") || path.starts_with('/') {
        return Some(path.to_string());
    }
    let safe_path = path.trim_start_matches('/');
    if safe_path.contains("..") {
        return None;
    }
    Some(format!("/storage/{safe_path}"))
}

fn is_managed_upload(path: &str) -> bool {
    path.starts_with("menu-items/") && !path.contains("..")
}

pub async fn index(
    Authenticated(_user): Authenticated<User>,
    Query(filters): Query<MenuItemFilters>,
) -> laravel::Result<laravel::inertia::Page> {
    let search_clean = filters.search.as_deref().unwrap_or("").trim().to_string();

    let availability_clean = match filters.availability.as_deref() {
        Some("available") => "available",
        Some("unavailable") => "unavailable",
        _ => "all",
    };

    let sort_clean = match filters.sort.as_deref() {
        Some("price_asc") => "price_asc",
        Some("price_desc") => "price_desc",
        Some("recent") => "recent",
        _ => "name",
    };

    let mut query = MenuItem::query().with(MenuItem::category);

    if !search_clean.is_empty() {
        query = query.filter(MenuItem::name.contains(&search_clean));
    }

    if let Some(category_id) = filters.category {
        query = query.filter(MenuItem::category_id.eq(category_id));
    }

    match availability_clean {
        "available" => {
            query = query.filter(MenuItem::is_available.eq(true));
        }
        "unavailable" => {
            query = query.filter(MenuItem::is_available.eq(false));
        }
        _ => {}
    }

    query = match sort_clean {
        "price_asc" => query.order_by(MenuItem::price_inr.asc()).order_by(MenuItem::id.asc()),
        "price_desc" => query.order_by(MenuItem::price_inr.desc()).order_by(MenuItem::id.asc()),
        "recent" => query.order_by(MenuItem::created_at.desc()).order_by(MenuItem::id.desc()),
        _ => query.order_by(MenuItem::name.asc()).order_by(MenuItem::id.asc()),
    };

    let paginator = query.paginate(MENU_ITEMS_PER_PAGE).await?.with_query_string();

    let total = paginator.total();
    let current_page = paginator.current_page();
    let last_page = paginator.last_page().max(1);
    let per_page = paginator.per_page();
    let item_count = paginator.items().len() as u64;
    let from = if total == 0 || item_count == 0 {
        0
    } else {
        (current_page - 1) * per_page + 1
    };
    let to = if from == 0 { 0 } else { from + item_count - 1 };

    let pagination = PaginationMeta {
        current_page,
        last_page,
        per_page,
        total,
        from,
        to,
        has_more_pages: paginator.has_more_pages(),
        previous_page_url: paginator.previous_page_url(),
        next_page_url: paginator.next_page_url(),
    };

    let menu_items = paginator
        .into_items()
        .into_iter()
        .map(|item| {
            let category_name = item.category.name.clone();
            let image_url = public_image_url(item.image_path.as_deref());
            MenuItemRow {
                id: item.id,
                category_id: item.category_id,
                category_name,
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

    let categories = Category::query()
        .order_by(Category::sort_order.asc())
        .order_by(Category::id.asc())
        .get()
        .await?
        .into_iter()
        .map(|category| CategoryOption {
            id: category.id,
            name: category.name,
            is_active: category.is_active,
        })
        .collect::<Vec<_>>();

    let active_filters = ActiveFilters {
        search: search_clean,
        category: filters.category,
        availability: availability_clean.to_string(),
        sort: sort_clean.to_string(),
    };

    Ok(laravel::inertia::render(
        "admin/MenuItems",
        laravel::inertia::props! {
            menuItems => menu_items,
            categories,
            filters => active_filters,
            pagination,
        },
    ))
}

pub async fn store(
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<MenuItemInput>,
) -> laravel::Result<Redirect> {
    let image_path = match input.image.as_ref() {
        Some(file) => Some(file.store(MENU_ITEMS_DIR).disk("public").await?),
        None => input
            .image_url
            .as_deref()
            .map(str::trim)
            .filter(|url| url.starts_with("http://") || url.starts_with("https://"))
            .map(str::to_string),
    };

    let _item = create!(MenuItem {
        image_path,
        ..&input
    })
    .await?;

    Ok(Redirect::back().with("status", "Menu item created successfully."))
}

pub async fn update(
    Authenticated(_user): Authenticated<User>,
    mut menu_item: MenuItem,
    Valid(input): Valid<MenuItemInput>,
) -> laravel::Result<Redirect> {
    let previous_image = menu_item.image_path.clone();

    let new_image_path = match input.image.as_ref() {
        Some(file) => Some(file.store(MENU_ITEMS_DIR).disk("public").await?),
        None => input
            .image_url
            .as_deref()
            .map(str::trim)
            .filter(|url| url.starts_with("http://") || url.starts_with("https://"))
            .map(str::to_string),
    };

    if let Some(stored_path) = new_image_path {
        update!(menu_item {
            image_path: Some(stored_path.clone()),
            ..&input
        })
        .await?;

        if let Some(old) = previous_image.as_deref() {
            if is_managed_upload(old) && old != stored_path {
                let _ = storage::disk("public")?.delete(old).await;
            }
        }
    } else {
        update!(menu_item { ..&input }).await?;
    }

    Ok(Redirect::back().with("status", "Menu item updated successfully."))
}

pub async fn toggle_availability(
    Authenticated(_user): Authenticated<User>,
    mut menu_item: MenuItem,
) -> laravel::Result<Redirect> {
    let next_state = !menu_item.is_available;
    update!(menu_item { is_available: next_state }).await?;

    let message = if next_state {
        format!("\"{}\" marked as available.", menu_item.name)
    } else {
        format!("\"{}\" marked as unavailable.", menu_item.name)
    };

    Ok(Redirect::back().with("status", message))
}

pub async fn destroy(
    Authenticated(_user): Authenticated<User>,
    menu_item: MenuItem,
) -> laravel::Result<Redirect> {
    let previous_image = menu_item.image_path.clone();
    menu_item.delete().await?;

    if let Some(old) = previous_image.as_deref() {
        if is_managed_upload(old) {
            let _ = storage::disk("public")?.delete(old).await;
        }
    }

    Ok(Redirect::back().with("status", "Menu item deleted successfully."))
}
