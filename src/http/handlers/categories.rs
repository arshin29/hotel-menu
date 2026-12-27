use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Category, User};

#[derive(Serialize)]
struct CategoryRow {
    id: i64,
    name: String,
    slug: String,
    description: Option<String>,
    is_active: bool,
    sort_order: i32,
    menu_items_count: u64,
}

#[laravel::input(fills = Category)]
#[validate(authenticated)]
pub struct StoreCategory {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(255), unique(Category::slug))]
    pub slug: String,
    pub description: Option<String>,
}

#[laravel::input(fills = Category)]
#[validate(authenticated)]
pub struct UpdateCategory {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(255), unique(Category::slug, ignore = route("category")))]
    pub slug: String,
    pub description: Option<String>,
    #[serde(default)]
    pub is_active: bool,
    #[serde(default)]
    #[validate(min_value(0))]
    pub sort_order: i32,
}

pub async fn index(Authenticated(_user): Authenticated<User>) -> laravel::Result<laravel::inertia::Page> {
    let categories = Category::query()
        .with_count(Category::menu_items)
        .order_by(Category::sort_order.asc())
        .order_by(Category::id.asc())
        .get()
        .await?
        .into_iter()
        .map(|category| CategoryRow {
            id: category.id,
            name: category.name,
            slug: category.slug,
            description: category.description,
            is_active: category.is_active,
            sort_order: category.sort_order,
            menu_items_count: category.menu_items.count(),
        })
        .collect::<Vec<_>>();

    Ok(laravel::inertia::render(
        "admin/Categories",
        laravel::inertia::props! { categories },
    ))
}

pub async fn store(
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<StoreCategory>,
) -> laravel::Result<Redirect> {
    let _category = create!(Category { ..input }).await?;

    Ok(redirect!(index).with("status", "Category created successfully."))
}

pub async fn update(
    Authenticated(_user): Authenticated<User>,
    mut category: Category,
    Valid(input): Valid<UpdateCategory>,
) -> laravel::Result<Redirect> {
    update!(category { ..input }).await?;

    Ok(redirect!(index).with("status", "Category updated successfully."))
}

pub async fn destroy(
    Authenticated(_user): Authenticated<User>,
    category: Category,
) -> laravel::Result<Redirect> {
    let item_count = category.menu_items().count().await?;

    if item_count > 0 {
        return Ok(redirect!(index).with(
            "error",
            format!(
                "Cannot delete \"{}\" because {item_count} menu item(s) still belong to it.",
                category.name
            ),
        ));
    }

    category.delete().await?;

    Ok(redirect!(index).with("status", "Category deleted successfully."))
}
