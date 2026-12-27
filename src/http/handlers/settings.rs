use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::storage;
use serde::Serialize;

use crate::http::handlers::menu_items::public_image_url;
use crate::models::{RestaurantSetting, User};

const SINGLETON_KEY: i32 = 1;
const LOGO_DIR: &str = "restaurant";

#[derive(Serialize, Clone)]
pub struct ResolvedSettings {
    pub restaurant_name: String,
    pub tagline: String,
    pub address: String,
    pub phone: String,
    pub email: String,
    pub opening_hours: String,
    pub logo_path: Option<String>,
    pub logo_url: Option<String>,
}

impl Default for ResolvedSettings {
    fn default() -> Self {
        Self {
            restaurant_name: "The Grand Table".to_string(),
            tagline: "Thoughtfully sourced seasonal ingredients, unhurried hospitality, and classic culinary craft served from quiet morning service through candlelit evening supper.".to_string(),
            address: "14 Heritage Boulevard, Residency Road, Bengaluru 560025".to_string(),
            phone: "+91 80 4000 0192".to_string(),
            email: "dining@thegrandtable.example".to_string(),
            opening_hours: "Breakfast: 7:00 AM – 10:30 AM\nLunch: 12:30 PM – 3:30 PM\nDinner: 7:00 PM – 11:00 PM".to_string(),
            logo_path: None,
            logo_url: None,
        }
    }
}

#[laravel::input(fills = RestaurantSetting)]
#[validate(authenticated)]
pub struct UpdateSettings {
    #[validate(required, max_length(120))]
    pub restaurant_name: String,
    #[validate(max_length(255))]
    pub tagline: Option<String>,
    #[validate(max_length(500))]
    pub address: Option<String>,
    #[validate(max_length(60))]
    pub phone: Option<String>,
    #[validate(email, max_length(255))]
    pub email: Option<String>,
    #[validate(max_length(1000))]
    pub opening_hours: Option<String>,
    #[fill(skip)]
    #[validate(mimes("jpeg", "jpg", "png", "webp"), max_kilobytes(5120))]
    pub logo: Option<UploadedFile>,
}

fn is_managed_logo(path: &str) -> bool {
    path.starts_with("restaurant/") && !path.contains("..")
}

pub async fn current_settings() -> laravel::Result<ResolvedSettings> {
    let record = RestaurantSetting::query()
        .filter(RestaurantSetting::singleton_key.eq(SINGLETON_KEY))
        .first()
        .await?;

    let defaults = ResolvedSettings::default();

    Ok(match record {
        Some(setting) => {
            let logo_url = public_image_url(setting.logo_path.as_deref());
            ResolvedSettings {
                restaurant_name: setting.restaurant_name,
                tagline: setting
                    .tagline
                    .filter(|s| !s.trim().is_empty())
                    .unwrap_or(defaults.tagline),
                address: setting
                    .address
                    .filter(|s| !s.trim().is_empty())
                    .unwrap_or(defaults.address),
                phone: setting
                    .phone
                    .filter(|s| !s.trim().is_empty())
                    .unwrap_or(defaults.phone),
                email: setting
                    .email
                    .filter(|s| !s.trim().is_empty())
                    .unwrap_or(defaults.email),
                opening_hours: setting
                    .opening_hours
                    .filter(|s| !s.trim().is_empty())
                    .unwrap_or(defaults.opening_hours),
                logo_path: setting.logo_path,
                logo_url,
            }
        }
        None => defaults,
    })
}

pub async fn edit(Authenticated(_user): Authenticated<User>) -> laravel::Result<Page> {
    let settings = current_settings().await?;

    Ok(inertia::render("admin/Settings", props! { settings }))
}

pub async fn update(
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<UpdateSettings>,
) -> laravel::Result<Redirect> {
    let existing = RestaurantSetting::query()
        .filter(RestaurantSetting::singleton_key.eq(SINGLETON_KEY))
        .first()
        .await?;

    let new_logo_path = match input.logo.as_ref() {
        Some(file) => Some(file.store(LOGO_DIR).disk("public").await?),
        None => None,
    };

    if let Some(mut record) = existing {
        let previous_logo = record.logo_path.clone();

        if let Some(stored_path) = new_logo_path {
            update!(record {
                logo_path: Some(stored_path.clone()),
                ..&input
            })
            .await?;

            if let Some(old) = previous_logo.as_deref() {
                if is_managed_logo(old) && old != stored_path {
                    let _ = storage::disk("public")?.delete(old).await;
                }
            }
        } else {
            update!(record { ..&input }).await?;
        }
    } else {
        create!(RestaurantSetting {
            singleton_key: SINGLETON_KEY,
            logo_path: new_logo_path,
            ..&input
        })
        .await?;
    }

    Ok(redirect!(edit).with("status", "Restaurant settings saved successfully."))
}
