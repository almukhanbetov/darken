package service

import (
	"database/sql"
	"fmt"
	"time"

	"github.com/event-rental/backend/internal/dto"
	"github.com/event-rental/backend/internal/model"
	"github.com/event-rental/backend/internal/repository"
)

type OrderService interface {
	Create(req dto.CreateOrderRequest) (*dto.OrderResponse, error)
	List(status, dateFrom, dateTo string, page, limit int) (*dto.OrderListResponse, error)
	GetByID(id int) (*dto.OrderResponse, error)
	UpdateStatus(id int, status string) error
}

type orderService struct {
	repo        repository.OrderRepository
	productRepo repository.ProductRepository
}

func NewOrderService(repo repository.OrderRepository, productRepo repository.ProductRepository) OrderService {
	return &orderService{repo: repo, productRepo: productRepo}
}

func (s *orderService) Create(req dto.CreateOrderRequest) (*dto.OrderResponse, error) {
	startDate, err := time.Parse("2006-01-02", req.StartDate)
	if err != nil {
		return nil, fmt.Errorf("invalid start_date: %w", err)
	}
	endDate, err := time.Parse("2006-01-02", req.EndDate)
	if err != nil {
		return nil, fmt.Errorf("invalid end_date: %w", err)
	}
	if !endDate.After(startDate) {
		return nil, fmt.Errorf("end_date must be after start_date")
	}

	days := int(endDate.Sub(startDate).Hours()/24) + 1
	items := make([]model.OrderItem, 0, len(req.Items))
	var total float64

	for _, reqItem := range req.Items {
		p, err := s.productRepo.GetByID(reqItem.ProductID)
		if err != nil {
			return nil, fmt.Errorf("product %d not found", reqItem.ProductID)
		}
		subtotal := p.PricePerDay * float64(reqItem.Quantity) * float64(days)
		total += subtotal
		items = append(items, model.OrderItem{
			ProductID:   p.ID,
			ProductName: p.Name,
			PricePerDay: p.PricePerDay,
			Quantity:    reqItem.Quantity,
			Subtotal:    subtotal,
		})
	}

	order := &model.Order{
		ClientName:  req.ClientName,
		Phone:       req.Phone,
		Email:       sql.NullString{String: req.Email, Valid: req.Email != ""},
		Address:     req.Address,
		StartDate:   startDate,
		EndDate:     endDate,
		Comment:     sql.NullString{String: req.Comment, Valid: req.Comment != ""},
		TotalAmount: total,
	}

	created, err := s.repo.Create(order, items)
	if err != nil {
		return nil, err
	}

	_, orderItems, err := s.repo.GetByID(created.ID)
	if err != nil {
		return nil, err
	}

	return orderToDTO(*created, orderItems), nil
}

func (s *orderService) List(status, dateFrom, dateTo string, page, limit int) (*dto.OrderListResponse, error) {
	orders, total, err := s.repo.List(status, dateFrom, dateTo, page, limit)
	if err != nil {
		return nil, err
	}
	result := make([]dto.OrderResponse, len(orders))
	for i, o := range orders {
		result[i] = *orderToDTO(o, nil)
	}
	return &dto.OrderListResponse{
		Data: result,
		Meta: dto.PaginationMeta{Total: total, Page: page, Limit: limit},
	}, nil
}

func (s *orderService) GetByID(id int) (*dto.OrderResponse, error) {
	o, items, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}
	return orderToDTO(*o, items), nil
}

func (s *orderService) UpdateStatus(id int, status string) error {
	return s.repo.UpdateStatus(id, status)
}

func orderToDTO(o model.Order, items []model.OrderItem) *dto.OrderResponse {
	resp := &dto.OrderResponse{
		ID:          o.ID,
		ClientName:  o.ClientName,
		Phone:       o.Phone,
		Email:       o.Email.String,
		Address:     o.Address,
		StartDate:   o.StartDate.Format("2006-01-02"),
		EndDate:     o.EndDate.Format("2006-01-02"),
		Comment:     o.Comment.String,
		TotalAmount: o.TotalAmount,
		Status:      o.Status,
		CreatedAt:   o.CreatedAt.Format(time.RFC3339),
		Items:       []dto.OrderItemResponse{},
	}
	for _, item := range items {
		resp.Items = append(resp.Items, dto.OrderItemResponse{
			ID:          item.ID,
			ProductID:   item.ProductID,
			ProductName: item.ProductName,
			PricePerDay: item.PricePerDay,
			Quantity:    item.Quantity,
			Subtotal:    item.Subtotal,
		})
	}
	return resp
}
