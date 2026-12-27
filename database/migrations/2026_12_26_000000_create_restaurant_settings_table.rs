use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("restaurant_settings", |table| {
            table.id();
            table.integer("singleton_key").unique().default(1);
            table.string("restaurant_name");
            table.string("tagline").nullable();
            table.text("address").nullable();
            table.string("phone").nullable();
            table.string("email").nullable();
            table.text("opening_hours").nullable();
            table.string("logo_path").nullable();
            table.timestamps();
        })
        .await
}
