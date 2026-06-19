package service

import (
	"fmt"
	"time"

	"github.com/event-rental/backend/internal/repository"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

type AuthService interface {
	Login(username, password string) (string, error)
	SeedAdmin(username, password string) error
}

type authService struct {
	repo      repository.AdminRepository
	jwtSecret string
}

func NewAuthService(repo repository.AdminRepository, jwtSecret string) AuthService {
	return &authService{repo: repo, jwtSecret: jwtSecret}
}

func (s *authService) Login(username, password string) (string, error) {
	admin, err := s.repo.GetByUsername(username)
	if err != nil {
		return "", fmt.Errorf("invalid credentials")
	}
	if err := bcrypt.CompareHashAndPassword([]byte(admin.PasswordHash), []byte(password)); err != nil {
		return "", fmt.Errorf("invalid credentials")
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": admin.ID,
		"exp": time.Now().Add(24 * time.Hour).Unix(),
	})
	signed, err := token.SignedString([]byte(s.jwtSecret))
	if err != nil {
		return "", fmt.Errorf("authService.Login sign: %w", err)
	}
	return signed, nil
}

func (s *authService) SeedAdmin(username, password string) error {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), 12)
	if err != nil {
		return fmt.Errorf("authService.SeedAdmin hash: %w", err)
	}
	return s.repo.UpsertAdmin(username, string(hash))
}
