use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct RestaurantSetting {
    pub id: i64,
    #[default]
    pub singleton_key: i32,
    pub restaurant_name: String,
    pub tagline: Option<String>,
    pub address: Option<String>,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub opening_hours: Option<String>,
    pub logo_path: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
