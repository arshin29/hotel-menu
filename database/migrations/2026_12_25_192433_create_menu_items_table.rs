use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("menu_items", |table| {
            table.id();
            table.foreign_id("category_id").constrained().restrict_on_delete();
            table.string("name");
            table.text("description");
            table.integer("price_inr");
            table.string("image_path").nullable();
            table.boolean("is_available").default(true);
            table.integer("sort_order").default(0);
            table.timestamps();
        })
        .await
}
