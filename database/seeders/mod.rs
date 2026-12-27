mod menu;

use laravel::db::seeder;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    menu::menu().await?;

    Ok(())
}
