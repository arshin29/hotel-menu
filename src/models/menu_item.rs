use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::Category;

#[model]
pub struct MenuItem {
    pub id: i64,
    pub category_id: i64,
    pub name: String,
    pub description: String,
    pub price_inr: i32,
    pub image_path: Option<String>,
    #[default]
    pub is_available: bool,
    #[default]
    pub sort_order: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub category: BelongsTo<Category>,
}
