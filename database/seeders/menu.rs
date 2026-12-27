use laravel::db::seeder;
use laravel::model::{create, update};

use crate::models::{Category, MenuItem};

struct SeedCategory {
    name: &'static str,
    slug: &'static str,
    description: &'static str,
    sort_order: i32,
    items: &'static [SeedMenuItem],
}

struct SeedMenuItem {
    name: &'static str,
    description: &'static str,
    price_inr: i32,
    sort_order: i32,
    image_path: &'static str,
}

const MENU_DATA: &[SeedCategory] = &[
    SeedCategory {
        name: "Starters",
        slug: "starters",
        description: "Warm soups, crisp bites, and tandoor-kissed small plates to open your meal.",
        sort_order: 1,
        items: &[
            SeedMenuItem {
                name: "Creamy Tomato Soup",
                description: "Slow-simmered vine tomatoes finished with fresh cream, basil oil, and crisp herb croutons.",
                price_inr: 250,
                sort_order: 1,
                image_path: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Crispy Vegetable Spring Rolls",
                description: "Golden pastry rolls stuffed with julienned seasonal vegetables, served with sweet chili dip.",
                price_inr: 280,
                sort_order: 2,
                image_path: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Paneer Tikka",
                description: "Char-grilled cottage cheese cubes marinated in spiced yogurt, bell peppers, and mint chutney.",
                price_inr: 360,
                sort_order: 3,
                image_path: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Garlic Bread",
                description: "Toasted artisan baguette brushed with roasted garlic butter, parsley, and warm melted herbs.",
                price_inr: 180,
                sort_order: 4,
                image_path: "https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?auto=format&fit=crop&w=900&q=80",
            },
        ],
    },
    SeedCategory {
        name: "Main Course",
        slug: "main-course",
        description: "Rich regional curries, fragrant rice dishes, handcrafted pasta, and hearty platters.",
        sort_order: 2,
        items: &[
            SeedMenuItem {
                name: "Paneer Butter Masala",
                description: "Soft cottage cheese simmered in a velvety tomato-cashew gravy scented with fenugreek leaves.",
                price_inr: 420,
                sort_order: 1,
                image_path: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Vegetable Biryani",
                description: "Aromatic long-grain basmati rice slow-cooked with saffron, garden vegetables, and whole spices.",
                price_inr: 380,
                sort_order: 2,
                image_path: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Dal Makhani",
                description: "Black lentils gently simmered overnight with cream, butter, and warm aromatic spices.",
                price_inr: 350,
                sort_order: 3,
                image_path: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Alfredo Pasta",
                description: "Al dente penne tossed in a silky parmesan-cream sauce with roasted garlic and fresh herbs.",
                price_inr: 400,
                sort_order: 4,
                image_path: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Grilled Vegetable Platter",
                description: "Flame-charred seasonal vegetables glazed with olive oil and rosemary, served with herb dip.",
                price_inr: 450,
                sort_order: 5,
                image_path: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80",
            },
        ],
    },
    SeedCategory {
        name: "Desserts",
        slug: "desserts",
        description: "Classic sweet finishes crafted daily by our in-house pastry kitchen.",
        sort_order: 3,
        items: &[
            SeedMenuItem {
                name: "Chocolate Brownie",
                description: "Warm fudgy dark chocolate brownie dusted with cocoa and drizzled with rich ganache.",
                price_inr: 220,
                sort_order: 1,
                image_path: "https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Classic Cheesecake",
                description: "Creamy baked cheesecake set on a buttery biscuit crust with a hint of vanilla bean.",
                price_inr: 280,
                sort_order: 2,
                image_path: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Gulab Jamun",
                description: "Soft milk dumplings steeped in warm cardamom and rosewater sugar syrup.",
                price_inr: 180,
                sort_order: 3,
                image_path: "https://images.unsplash.com/photo-1589119908995-c6837fa14848?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Vanilla Ice Cream",
                description: "Two chilled scoops of smooth Madagascar vanilla bean ice cream.",
                price_inr: 150,
                sort_order: 4,
                image_path: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?auto=format&fit=crop&w=900&q=80",
            },
        ],
    },
    SeedCategory {
        name: "Beverages",
        slug: "beverages",
        description: "Refreshing coolers, brewed estate coffee, aromatic teas, and fresh-pressed juices.",
        sort_order: 4,
        items: &[
            SeedMenuItem {
                name: "Fresh Lime Soda",
                description: "Chilled sparkling limeade balanced to your preference—sweet, salted, or mixed.",
                price_inr: 120,
                sort_order: 1,
                image_path: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Cold Coffee",
                description: "House-roasted coffee blended smoothly with chilled milk, ice, and light froth.",
                price_inr: 180,
                sort_order: 2,
                image_path: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Masala Chai",
                description: "Traditional spiced black tea brewed with fresh ginger, cardamom, cinnamon, and milk.",
                price_inr: 90,
                sort_order: 3,
                image_path: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=900&q=80",
            },
            SeedMenuItem {
                name: "Fresh Orange Juice",
                description: "Crisp, naturally sweet orange juice pressed fresh to order with no added sugar.",
                price_inr: 160,
                sort_order: 4,
                image_path: "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=900&q=80",
            },
        ],
    },
];

#[seeder(without_events)]
pub async fn menu() -> laravel::Result<()> {
    for seed_category in MENU_DATA {
        let existing_category = Category::query()
            .filter(Category::slug.eq(seed_category.slug))
            .first()
            .await?;

        let category = match existing_category {
            Some(category) => category,
            None => {
                create!(Category {
                    name: seed_category.name,
                    slug: seed_category.slug,
                    description: seed_category.description,
                    is_active: true,
                    sort_order: seed_category.sort_order,
                })
                .await?
            }
        };

        for seed_item in seed_category.items {
            let existing_item = MenuItem::query()
                .filter(MenuItem::category_id.eq(category.id) & MenuItem::name.eq(seed_item.name))
                .first()
                .await?;

            match existing_item {
                Some(mut item) => {
                    if item
                        .image_path
                        .as_deref()
                        .map(str::trim)
                        .is_none_or(str::is_empty)
                    {
                        update!(item {
                            image_path: Some(seed_item.image_path.to_string()),
                        })
                        .await?;
                    }
                }
                None => {
                    create!(MenuItem {
                        category_id: category.id,
                        name: seed_item.name,
                        description: seed_item.description,
                        price_inr: seed_item.price_inr,
                        image_path: Some(seed_item.image_path.to_string()),
                        is_available: true,
                        sort_order: seed_item.sort_order,
                    })
                    .await?;
                }
            }
        }
    }

    Ok(())
}
