package repository

import (
	"fmt"

	"github.com/event-rental/backend/internal/model"
	"github.com/jmoiron/sqlx"
)

type CallbackRepository interface {
	Create(name, phone string) (*model.Callback, error)
	List() ([]model.Callback, error)
}

type callbackRepo struct{ db *sqlx.DB }

func NewCallbackRepository(db *sqlx.DB) CallbackRepository {
	return &callbackRepo{db: db}
}

func (r *callbackRepo) Create(name, phone string) (*model.Callback, error) {
	var c model.Callback
	err := r.db.QueryRowx(
		`INSERT INTO callbacks (name, phone) VALUES ($1, $2) RETURNING *`,
		name, phone,
	).StructScan(&c)
	if err != nil {
		return nil, fmt.Errorf("callbackRepo.Create: %w", err)
	}
	return &c, nil
}

func (r *callbackRepo) List() ([]model.Callback, error) {
	var callbacks []model.Callback
	err := r.db.Select(&callbacks, `SELECT * FROM callbacks ORDER BY created_at DESC`)
	if err != nil {
		return nil, fmt.Errorf("callbackRepo.List: %w", err)
	}
	return callbacks, nil
}
