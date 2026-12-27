use laravel::model::{HasMany, model};
use laravel::time::Timestamp;

use crate::models::MenuItem;

#[model]
pub struct Category {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub description: Option<String>,
    #[default]
    pub is_active: bool,
    #[default]
    pub sort_order: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub menu_items: HasMany<MenuItem>,
}
