package service

import (
	"github.com/event-rental/backend/internal/dto"
	"github.com/event-rental/backend/internal/model"
	"github.com/event-rental/backend/internal/repository"
	"github.com/lib/pq"
)

type ProductService interface {
	List(f dto.ProductFilter) (*dto.ProductListResponse, error)
	GetByID(id int) (*dto.ProductResponse, error)
	GetRelated(categorySlug string, excludeID int) ([]dto.ProductResponse, error)
	ValidateCart(items []dto.CartItemRequest) (*dto.CartValidateResponse, error)
	Create(req dto.CreateProductRequest) (*dto.ProductResponse, error)
	Update(id int, req dto.UpdateProductRequest) (*dto.ProductResponse, error)
	Delete(id int) error
}

type productService struct{ repo repository.ProductRepository }

func NewProductService(repo repository.ProductRepository) ProductService {
	return &productService{repo: repo}
}

func (s *productService) List(f dto.ProductFilter) (*dto.ProductListResponse, error) {
	products, total, err := s.repo.List(f)
	if err != nil {
		return nil, err
	}
	resp := make([]dto.ProductResponse, len(products))
	for i, p := range products {
		resp[i] = productToDTO(p)
	}
	return &dto.ProductListResponse{
		Data: resp,
		Meta: dto.PaginationMeta{Total: total, Page: f.Page, Limit: f.Limit},
	}, nil
}

func (s *productService) GetByID(id int) (*dto.ProductResponse, error) {
	p, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}
	r := productToDTO(*p)
	return &r, nil
}

func (s *productService) GetRelated(categorySlug string, excludeID int) ([]dto.ProductResponse, error) {
	products, err := s.repo.GetByCategory(categorySlug, excludeID, 4)
	if err != nil {
		return nil, err
	}
	resp := make([]dto.ProductResponse, len(products))
	for i, p := range products {
		resp[i] = productToDTO(p)
	}
	return resp, nil
}

func (s *productService) ValidateCart(items []dto.CartItemRequest) (*dto.CartValidateResponse, error) {
	validated, err := s.repo.ValidateStock(items)
	if err != nil {
		return nil, err
	}
	return &dto.CartValidateResponse{Items: validated}, nil
}

func (s *productService) Create(req dto.CreateProductRequest) (*dto.ProductResponse, error) {
	images := req.Images
	if images == nil {
		images = []string{}
	}
	p, err := s.repo.Create(&model.Product{
		CategoryID:  req.CategoryID,
		Name:        req.Name,
		Description: req.Description,
		PricePerDay: req.PricePerDay,
		Stock:       req.Stock,
		IsActive:    req.IsActive,
		IsPopular:   req.IsPopular,
		Images:      pq.StringArray(images),
	})
	if err != nil {
		return nil, err
	}
	r := productToDTO(*p)
	return &r, nil
}

func (s *productService) Update(id int, req dto.UpdateProductRequest) (*dto.ProductResponse, error) {
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}

	if req.CategoryID != nil {
		existing.CategoryID = *req.CategoryID
	}
	if req.Name != nil {
		existing.Name = *req.Name
	}
	if req.Description != nil {
		existing.Description = *req.Description
	}
	if req.PricePerDay != nil {
		existing.PricePerDay = *req.PricePerDay
	}
	if req.Stock != nil {
		existing.Stock = *req.Stock
	}
	if req.IsActive != nil {
		existing.IsActive = *req.IsActive
	}
	if req.IsPopular != nil {
		existing.IsPopular = *req.IsPopular
	}
	if req.Images != nil {
		existing.Images = pq.StringArray(req.Images)
	}

	p, err := s.repo.Update(existing)
	if err != nil {
		return nil, err
	}
	r := productToDTO(*p)
	return &r, nil
}

func (s *productService) Delete(id int) error {
	return s.repo.SoftDelete(id)
}

func productToDTO(p model.Product) dto.ProductResponse {
	images := []string(p.Images)
	if images == nil {
		images = []string{}
	}
	return dto.ProductResponse{
		ID:           p.ID,
		CategoryID:   p.CategoryID,
		CategoryName: p.CategoryName,
		CategorySlug: p.CategorySlug,
		Name:         p.Name,
		Description:  p.Description,
		PricePerDay:  p.PricePerDay,
		Stock:        p.Stock,
		IsActive:     p.IsActive,
		IsPopular:    p.IsPopular,
		Images:       images,
	}
}
