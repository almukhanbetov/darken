package service

import (
	"github.com/event-rental/backend/internal/dto"
	"github.com/event-rental/backend/internal/model"
	"github.com/event-rental/backend/internal/repository"
)

type CategoryService interface {
	List() ([]dto.CategoryResponse, error)
	Create(req dto.CategoryResponse) (*dto.CategoryResponse, error)
	Update(id int, req dto.CategoryResponse) (*dto.CategoryResponse, error)
	Delete(id int) error
}

type categoryService struct{ repo repository.CategoryRepository }

func NewCategoryService(repo repository.CategoryRepository) CategoryService {
	return &categoryService{repo: repo}
}

func (s *categoryService) List() ([]dto.CategoryResponse, error) {
	cats, err := s.repo.List()
	if err != nil {
		return nil, err
	}
	result := make([]dto.CategoryResponse, len(cats))
	for i, c := range cats {
		result[i] = categoryToDTO(c)
	}
	return result, nil
}

func (s *categoryService) Create(req dto.CategoryResponse) (*dto.CategoryResponse, error) {
	c, err := s.repo.Create(&model.Category{
		Name:      req.Name,
		Slug:      req.Slug,
		IconURL:   req.IconURL,
		SortOrder: req.SortOrder,
	})
	if err != nil {
		return nil, err
	}
	r := categoryToDTO(*c)
	return &r, nil
}

func (s *categoryService) Update(id int, req dto.CategoryResponse) (*dto.CategoryResponse, error) {
	c, err := s.repo.Update(&model.Category{
		ID:        id,
		Name:      req.Name,
		Slug:      req.Slug,
		IconURL:   req.IconURL,
		SortOrder: req.SortOrder,
	})
	if err != nil {
		return nil, err
	}
	r := categoryToDTO(*c)
	return &r, nil
}

func (s *categoryService) Delete(id int) error {
	return s.repo.Delete(id)
}

func categoryToDTO(c model.Category) dto.CategoryResponse {
	return dto.CategoryResponse{
		ID:        c.ID,
		Name:      c.Name,
		Slug:      c.Slug,
		IconURL:   c.IconURL,
		SortOrder: c.SortOrder,
	}
}
