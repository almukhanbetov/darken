package model

import (
	"database/sql"
	"time"

	"github.com/lib/pq"
)

type Category struct {
	ID        int       `db:"id"`
	Name      string    `db:"name"`
	Slug      string    `db:"slug"`
	IconURL   string    `db:"icon_url"`
	SortOrder int       `db:"sort_order"`
	CreatedAt time.Time `db:"created_at"`
}

type Product struct {
	ID           int            `db:"id"`
	CategoryID   int            `db:"category_id"`
	Name         string         `db:"name"`
	Description  string         `db:"description"`
	PricePerDay  float64        `db:"price_per_day"`
	Stock        int            `db:"stock"`
	IsActive     bool           `db:"is_active"`
	IsPopular    bool           `db:"is_popular"`
	Images       pq.StringArray `db:"images"`
	CreatedAt    time.Time      `db:"created_at"`
	UpdatedAt    time.Time      `db:"updated_at"`
	DeletedAt    sql.NullTime   `db:"deleted_at"`
	CategoryName string         `db:"category_name"`
	CategorySlug string         `db:"category_slug"`
}

type Order struct {
	ID          int            `db:"id"`
	ClientName  string         `db:"client_name"`
	Phone       string         `db:"phone"`
	Email       sql.NullString `db:"email"`
	Address     string         `db:"address"`
	StartDate   time.Time      `db:"start_date"`
	EndDate     time.Time      `db:"end_date"`
	Comment     sql.NullString `db:"comment"`
	TotalAmount float64        `db:"total_amount"`
	Status      string         `db:"status"`
	CreatedAt   time.Time      `db:"created_at"`
	UpdatedAt   time.Time      `db:"updated_at"`
}

type OrderItem struct {
	ID           int     `db:"id"`
	OrderID      int     `db:"order_id"`
	ProductID    int     `db:"product_id"`
	ProductName  string  `db:"product_name"`
	PricePerDay  float64 `db:"price_per_day"`
	Quantity     int     `db:"quantity"`
	Subtotal     float64 `db:"subtotal"`
}

type Callback struct {
	ID        int       `db:"id"`
	Name      string    `db:"name"`
	Phone     string    `db:"phone"`
	IsHandled bool      `db:"is_handled"`
	CreatedAt time.Time `db:"created_at"`
}

type Admin struct {
	ID           int       `db:"id"`
	Username     string    `db:"username"`
	PasswordHash string    `db:"password_hash"`
	CreatedAt    time.Time `db:"created_at"`
}
