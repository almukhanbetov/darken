package repository

import (
	"fmt"

	"github.com/event-rental/backend/internal/model"
	"github.com/jmoiron/sqlx"
)

type AdminRepository interface {
	GetByUsername(username string) (*model.Admin, error)
	UpsertAdmin(username, passwordHash string) error
}

type adminRepo struct{ db *sqlx.DB }

func NewAdminRepository(db *sqlx.DB) AdminRepository {
	return &adminRepo{db: db}
}

func (r *adminRepo) GetByUsername(username string) (*model.Admin, error) {
	var a model.Admin
	err := r.db.Get(&a, `SELECT * FROM admins WHERE username = $1`, username)
	if err != nil {
		return nil, fmt.Errorf("adminRepo.GetByUsername: %w", err)
	}
	return &a, nil
}

func (r *adminRepo) UpsertAdmin(username, passwordHash string) error {
	_, err := r.db.Exec(`
		INSERT INTO admins (username, password_hash)
		VALUES ($1, $2)
		ON CONFLICT (username) DO UPDATE SET password_hash = $2`,
		username, passwordHash,
	)
	if err != nil {
		return fmt.Errorf("adminRepo.UpsertAdmin: %w", err)
	}
	return nil
}
