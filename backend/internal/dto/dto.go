package dto

// ---- Category ----

type CategoryResponse struct {
	ID        int    `json:"id"`
	Name      string `json:"name"`
	Slug      string `json:"slug"`
	IconURL   string `json:"icon_url"`
	SortOrder int    `json:"sort_order"`
}

// ---- Product ----

type ProductListResponse struct {
	Data []ProductResponse `json:"data"`
	Meta PaginationMeta    `json:"meta"`
}

type ProductResponse struct {
	ID           int      `json:"id"`
	CategoryID   int      `json:"category_id"`
	CategoryName string   `json:"category_name"`
	CategorySlug string   `json:"category_slug"`
	Name         string   `json:"name"`
	Description  string   `json:"description"`
	PricePerDay  float64  `json:"price_per_day"`
	Stock        int      `json:"stock"`
	IsActive     bool     `json:"is_active"`
	IsPopular    bool     `json:"is_popular"`
	Images       []string `json:"images"`
}

type ProductFilter struct {
	Category  string  `form:"category"`
	Q         string  `form:"q"`
	PriceFrom float64 `form:"price_from"`
	PriceTo   float64 `form:"price_to"`
	InStock   bool    `form:"in_stock"`
	Popular   bool    `form:"popular"`
	Page      int     `form:"page"`
	Limit     int     `form:"limit"`
}

type CreateProductRequest struct {
	CategoryID  int      `json:"category_id"  binding:"required"`
	Name        string   `json:"name"         binding:"required,min=2,max=255"`
	Description string   `json:"description"`
	PricePerDay float64  `json:"price_per_day" binding:"required,gt=0"`
	Stock       int      `json:"stock"         binding:"min=0"`
	IsActive    bool     `json:"is_active"`
	IsPopular   bool     `json:"is_popular"`
	Images      []string `json:"images"`
}

type UpdateProductRequest struct {
	CategoryID  *int     `json:"category_id"`
	Name        *string  `json:"name"         binding:"omitempty,min=2,max=255"`
	Description *string  `json:"description"`
	PricePerDay *float64 `json:"price_per_day" binding:"omitempty,gt=0"`
	Stock       *int     `json:"stock"         binding:"omitempty,min=0"`
	IsActive    *bool    `json:"is_active"`
	IsPopular   *bool    `json:"is_popular"`
	Images      []string `json:"images"`
}

// ---- Order ----

type CreateOrderRequest struct {
	ClientName string              `json:"client_name" binding:"required,min=2,max=255"`
	Phone      string              `json:"phone"       binding:"required"`
	Email      string              `json:"email"`
	Address    string              `json:"address"     binding:"required"`
	StartDate  string              `json:"start_date"  binding:"required"`
	EndDate    string              `json:"end_date"    binding:"required"`
	Comment    string              `json:"comment"`
	Items      []OrderItemRequest  `json:"items"       binding:"required,min=1,dive"`
}

type OrderItemRequest struct {
	ProductID int `json:"product_id" binding:"required"`
	Quantity  int `json:"quantity"   binding:"required,min=1"`
}

type OrderResponse struct {
	ID          int                  `json:"id"`
	ClientName  string               `json:"client_name"`
	Phone       string               `json:"phone"`
	Email       string               `json:"email"`
	Address     string               `json:"address"`
	StartDate   string               `json:"start_date"`
	EndDate     string               `json:"end_date"`
	Comment     string               `json:"comment"`
	TotalAmount float64              `json:"total_amount"`
	Status      string               `json:"status"`
	Items       []OrderItemResponse  `json:"items"`
	CreatedAt   string               `json:"created_at"`
}

type OrderItemResponse struct {
	ID           int     `json:"id"`
	ProductID    int     `json:"product_id"`
	ProductName  string  `json:"product_name"`
	PricePerDay  float64 `json:"price_per_day"`
	Quantity     int     `json:"quantity"`
	Subtotal     float64 `json:"subtotal"`
}

type UpdateOrderStatusRequest struct {
	Status string `json:"status" binding:"required,oneof=new confirmed rented completed cancelled"`
}

type OrderListResponse struct {
	Data []OrderResponse `json:"data"`
	Meta PaginationMeta  `json:"meta"`
}

// ---- Cart ----

type CartValidateRequest struct {
	Items []CartItemRequest `json:"items" binding:"required,min=1,dive"`
}

type CartItemRequest struct {
	ProductID int `json:"product_id" binding:"required"`
	Quantity  int `json:"quantity"   binding:"required,min=1"`
}

type CartValidateResponse struct {
	Items []CartItemValidated `json:"items"`
}

type CartItemValidated struct {
	ProductID    int     `json:"product_id"`
	RequestedQty int     `json:"requested_qty"`
	AvailableQty int     `json:"available_qty"`
	IsAvailable  bool    `json:"is_available"`
	PricePerDay  float64 `json:"price_per_day"`
	ProductName  string  `json:"product_name"`
}

// ---- Callback ----

type CreateCallbackRequest struct {
	Name  string `json:"name"  binding:"required,min=2,max=255"`
	Phone string `json:"phone" binding:"required"`
}

// ---- Auth ----

type AdminLoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type AdminLoginResponse struct {
	Token string `json:"token"`
}

// ---- Upload ----

type UploadResponse struct {
	URL string `json:"url"`
}

// ---- Shared ----

type PaginationMeta struct {
	Total int `json:"total"`
	Page  int `json:"page"`
	Limit int `json:"limit"`
}

type ErrorResponse struct {
	Error string `json:"error"`
	Code  string `json:"code,omitempty"`
}
