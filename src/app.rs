use laravel::foundation::ApplicationBuilder;
use laravel::{Application, inertia, model};

use crate::http::middleware::{HandleInertiaRequests, example_middleware};
use crate::models::User;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, config| {
            if !config.app.env.is_local() {
                middleware.trust_proxies(["*"]);

                let mut trusted_hosts = vec!["*.vercel.app".to_string()];
                if let Some(host) = config
                    .app
                    .url
                    .split("://")
                    .nth(1)
                    .and_then(|rest| rest.split('/').next())
                    .and_then(|host_port| host_port.split(':').next())
                    .filter(|host| !host.is_empty())
                    && !host.ends_with(".vercel.app")
                {
                    trusted_hosts.push(host.to_string());
                    trusted_hosts.push(format!("*.{host}"));
                }
                middleware.trust_hosts(trusted_hosts);
            }

            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(example_middleware);
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
