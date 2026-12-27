use laravel::console::{Console, command};
use laravel::hash;
use laravel::model::create;

use crate::models::User;

/// Create the initial admin account from ADMIN_EMAIL and ADMIN_PASSWORD environment variables.
#[command("admin:create")]
pub async fn create_admin(console: &mut Console) -> laravel::Result<u8> {
    let email = match std::env::var("ADMIN_EMAIL") {
        Ok(value) => value.trim().to_lowercase(),
        Err(_) => {
            console.error("ADMIN_EMAIL environment variable is required.");
            return Ok(1);
        }
    };

    let password = match std::env::var("ADMIN_PASSWORD") {
        Ok(value) if !value.is_empty() => value,
        _ => {
            console.error("ADMIN_PASSWORD environment variable is required and cannot be empty.");
            return Ok(1);
        }
    };

    if email.is_empty() {
        console.error("ADMIN_EMAIL cannot be empty.");
        return Ok(1);
    }

    let exists = User::query()
        .filter(User::email.eq(&email))
        .exists()
        .await?;

    if exists {
        console.error(format!("An account with email `{email}` already exists."));
        return Ok(1);
    }

    let password_hash = hash::make(&password).await?;

    create!(User {
        name: "Administrator",
        email: &email,
        email_verified_at: laravel::now(),
        password: password_hash,
    })
    .await?;

    console.line(format!("Admin account created for `{email}`."));

    Ok(0)
}
