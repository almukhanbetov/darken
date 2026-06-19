package repository

import (
	"fmt"

	"github.com/event-rental/backend/internal/model"
	"github.com/jmoiron/sqlx"
)

type CategoryRepository interface {
	List() ([]model.Category, error)
	GetByID(id int) (*model.Category, error)
	Create(c *model.Category) (*model.Category, error)
	Update(c *model.Category) (*model.Category, error)
	Delete(id int) error
}

type categoryRepo struct{ db *sqlx.DB }

func NewCategoryRepository(db *sqlx.DB) CategoryRepository {
	return &categoryRepo{db: db}
}

func (r *categoryRepo) List() ([]model.Category, error) {
	var cats []model.Category
	err := r.db.Select(&cats, `SELECT * FROM categories ORDER BY sort_order, id`)
	if err != nil {
		return nil, fmt.Errorf("categoryRepo.List: %w", err)
	}
	return cats, nil
}

func (r *categoryRepo) GetByID(id int) (*model.Category, error) {
	var c model.Category
	err := r.db.Get(&c, `SELECT * FROM categories WHERE id = $1`, id)
	if err != nil {
		return nil, fmt.Errorf("categoryRepo.GetByID: %w", err)
	}
	return &c, nil
}

func (r *categoryRepo) Create(c *model.Category) (*model.Category, error) {
	err := r.db.QueryRowx(
		`INSERT INTO categories (name, slug, icon_url, sort_order)
		 VALUES ($1, $2, $3, $4)
		 RETURNING *`,
		c.Name, c.Slug, c.IconURL, c.SortOrder,
	).StructScan(c)
	if err != nil {
		return nil, fmt.Errorf("categoryRepo.Create: %w", err)
	}
	return c, nil
}

func (r *categoryRepo) Update(c *model.Category) (*model.Category, error) {
	err := r.db.QueryRowx(
		`UPDATE categories SET name=$1, slug=$2, icon_url=$3, sort_order=$4
		 WHERE id=$5 RETURNING *`,
		c.Name, c.Slug, c.IconURL, c.SortOrder, c.ID,
	).StructScan(c)
	if err != nil {
		return nil, fmt.Errorf("categoryRepo.Update: %w", err)
	}
	return c, nil
}

func (r *categoryRepo) Delete(id int) error {
	_, err := r.db.Exec(`DELETE FROM categories WHERE id = $1`, id)
	if err != nil {
		return fmt.Errorf("categoryRepo.Delete: %w", err)
	}
	return nil
}
