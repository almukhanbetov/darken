package repository

import (
	"fmt"
	"strings"

	"github.com/event-rental/backend/internal/dto"
	"github.com/event-rental/backend/internal/model"
	"github.com/jmoiron/sqlx"
	"github.com/lib/pq"
)

type ProductRepository interface {
	List(f dto.ProductFilter) ([]model.Product, int, error)
	GetByID(id int) (*model.Product, error)
	GetByCategory(categorySlug string, excludeID, limit int) ([]model.Product, error)
	Create(p *model.Product) (*model.Product, error)
	Update(p *model.Product) (*model.Product, error)
	SoftDelete(id int) error
	ValidateStock(items []dto.CartItemRequest) ([]dto.CartItemValidated, error)
}

type productRepo struct{ db *sqlx.DB }

func NewProductRepository(db *sqlx.DB) ProductRepository {
	return &productRepo{db: db}
}

func (r *productRepo) List(f dto.ProductFilter) ([]model.Product, int, error) {
	if f.Page < 1 {
		f.Page = 1
	}
	if f.Limit < 1 || f.Limit > 100 {
		f.Limit = 20
	}

	conditions := []string{"p.deleted_at IS NULL", "p.is_active = true"}
	args := []interface{}{}
	argN := 1

	if f.Category != "" {
		conditions = append(conditions, fmt.Sprintf("c.slug = $%d", argN))
		args = append(args, f.Category)
		argN++
	}
	if f.Q != "" {
		conditions = append(conditions, fmt.Sprintf("(p.name ILIKE $%d OR p.description ILIKE $%d)", argN, argN))
		args = append(args, "%"+f.Q+"%")
		argN++
	}
	if f.PriceFrom > 0 {
		conditions = append(conditions, fmt.Sprintf("p.price_per_day >= $%d", argN))
		args = append(args, f.PriceFrom)
		argN++
	}
	if f.PriceTo > 0 {
		conditions = append(conditions, fmt.Sprintf("p.price_per_day <= $%d", argN))
		args = append(args, f.PriceTo)
		argN++
	}
	if f.InStock {
		conditions = append(conditions, "p.stock > 0")
	}
	if f.Popular {
		conditions = append(conditions, "p.is_popular = true")
	}

	where := "WHERE " + strings.Join(conditions, " AND ")

	var total int
	countQuery := fmt.Sprintf(`SELECT COUNT(*) FROM products p
		LEFT JOIN categories c ON c.id = p.category_id %s`, where)
	if err := r.db.QueryRow(countQuery, args...).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("productRepo.List count: %w", err)
	}

	offset := (f.Page - 1) * f.Limit
	args = append(args, f.Limit, offset)

	query := fmt.Sprintf(`
		SELECT p.*, c.name AS category_name, c.slug AS category_slug
		FROM products p
		LEFT JOIN categories c ON c.id = p.category_id
		%s
		ORDER BY p.is_popular DESC, p.id DESC
		LIMIT $%d OFFSET $%d`, where, argN, argN+1)

	var products []model.Product
	if err := r.db.Select(&products, query, args...); err != nil {
		return nil, 0, fmt.Errorf("productRepo.List: %w", err)
	}
	return products, total, nil
}

func (r *productRepo) GetByID(id int) (*model.Product, error) {
	var p model.Product
	err := r.db.QueryRowx(`
		SELECT p.*, c.name AS category_name, c.slug AS category_slug
		FROM products p
		LEFT JOIN categories c ON c.id = p.category_id
		WHERE p.id = $1 AND p.deleted_at IS NULL`, id,
	).StructScan(&p)
	if err != nil {
		return nil, fmt.Errorf("productRepo.GetByID: %w", err)
	}
	return &p, nil
}

func (r *productRepo) GetByCategory(categorySlug string, excludeID, limit int) ([]model.Product, error) {
	var products []model.Product
	err := r.db.Select(&products, `
		SELECT p.*, c.name AS category_name, c.slug AS category_slug
		FROM products p
		LEFT JOIN categories c ON c.id = p.category_id
		WHERE c.slug = $1 AND p.id != $2 AND p.deleted_at IS NULL AND p.is_active = true
		ORDER BY p.id DESC
		LIMIT $3`, categorySlug, excludeID, limit)
	if err != nil {
		return nil, fmt.Errorf("productRepo.GetByCategory: %w", err)
	}
	return products, nil
}

func (r *productRepo) Create(p *model.Product) (*model.Product, error) {
	err := r.db.QueryRowx(`
		INSERT INTO products (category_id, name, description, price_per_day, stock, is_active, is_popular, images)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
		RETURNING *`,
		p.CategoryID, p.Name, p.Description, p.PricePerDay,
		p.Stock, p.IsActive, p.IsPopular, pq.Array(p.Images),
	).StructScan(p)
	if err != nil {
		return nil, fmt.Errorf("productRepo.Create: %w", err)
	}
	return p, nil
}

func (r *productRepo) Update(p *model.Product) (*model.Product, error) {
	err := r.db.QueryRowx(`
		UPDATE products
		SET category_id=$1, name=$2, description=$3, price_per_day=$4,
		    stock=$5, is_active=$6, is_popular=$7, images=$8, updated_at=now()
		WHERE id=$9 AND deleted_at IS NULL
		RETURNING *`,
		p.CategoryID, p.Name, p.Description, p.PricePerDay,
		p.Stock, p.IsActive, p.IsPopular, pq.Array(p.Images), p.ID,
	).StructScan(p)
	if err != nil {
		return nil, fmt.Errorf("productRepo.Update: %w", err)
	}
	return p, nil
}

func (r *productRepo) SoftDelete(id int) error {
	_, err := r.db.Exec(`UPDATE products SET deleted_at=now() WHERE id=$1`, id)
	if err != nil {
		return fmt.Errorf("productRepo.SoftDelete: %w", err)
	}
	return nil
}

func (r *productRepo) ValidateStock(items []dto.CartItemRequest) ([]dto.CartItemValidated, error) {
	result := make([]dto.CartItemValidated, 0, len(items))
	for _, item := range items {
		var p model.Product
		err := r.db.QueryRowx(
			`SELECT id, name, price_per_day, stock FROM products WHERE id=$1 AND deleted_at IS NULL`,
			item.ProductID,
		).StructScan(&p)
		if err != nil {
			result = append(result, dto.CartItemValidated{
				ProductID:    item.ProductID,
				RequestedQty: item.Quantity,
				AvailableQty: 0,
				IsAvailable:  false,
			})
			continue
		}
		result = append(result, dto.CartItemValidated{
			ProductID:    item.ProductID,
			RequestedQty: item.Quantity,
			AvailableQty: p.Stock,
			IsAvailable:  p.Stock >= item.Quantity,
			PricePerDay:  p.PricePerDay,
			ProductName:  p.Name,
		})
	}
	return result, nil
}
