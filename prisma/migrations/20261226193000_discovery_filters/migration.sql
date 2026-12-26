BEGIN;

CREATE INDEX "Restaurant_city_is_open_rating_idx"
  ON "Restaurant" ("city", "is_open", "rating");
CREATE INDEX "Dish_restaurant_id_price_idx"
  ON "Dish" ("restaurant_id", "price");

COMMIT;
