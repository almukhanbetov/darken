package repository

import (
	"fmt"

	"github.com/event-rental/backend/internal/model"
	"github.com/jmoiron/sqlx"
)

type OrderRepository interface {
	Create(o *model.Order, items []model.OrderItem) (*model.Order, error)
	List(status, dateFrom, dateTo string, page, limit int) ([]model.Order, int, error)
	GetByID(id int) (*model.Order, []model.OrderItem, error)
	UpdateStatus(id int, status string) error
}

type orderRepo struct{ db *sqlx.DB }

func NewOrderRepository(db *sqlx.DB) OrderRepository {
	return &orderRepo{db: db}
}

func (r *orderRepo) Create(o *model.Order, items []model.OrderItem) (*model.Order, error) {
	tx, err := r.db.Beginx()
	if err != nil {
		return nil, fmt.Errorf("orderRepo.Create begin: %w", err)
	}
	defer func() {
		if err != nil {
			_ = tx.Rollback()
		}
	}()

	err = tx.QueryRowx(`
		INSERT INTO orders (client_name, phone, email, address, start_date, end_date, comment, total_amount, status)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'new')
		RETURNING *`,
		o.ClientName, o.Phone, o.Email, o.Address,
		o.StartDate, o.EndDate, o.Comment, o.TotalAmount,
	).StructScan(o)
	if err != nil {
		return nil, fmt.Errorf("orderRepo.Create insert order: %w", err)
	}

	for i := range items {
		items[i].OrderID = o.ID
		_, err = tx.Exec(`
			INSERT INTO order_items (order_id, product_id, product_name, price_per_day, quantity, subtotal)
			VALUES ($1,$2,$3,$4,$5,$6)`,
			o.ID, items[i].ProductID, items[i].ProductName,
			items[i].PricePerDay, items[i].Quantity, items[i].Subtotal,
		)
		if err != nil {
			return nil, fmt.Errorf("orderRepo.Create insert item: %w", err)
		}
	}

	if err = tx.Commit(); err != nil {
		return nil, fmt.Errorf("orderRepo.Create commit: %w", err)
	}
	return o, nil
}

func (r *orderRepo) List(status, dateFrom, dateTo string, page, limit int) ([]model.Order, int, error) {
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 20
	}

	args := []interface{}{}
	conds := []string{"1=1"}
	n := 1

	if status != "" {
		conds = append(conds, fmt.Sprintf("status = $%d", n))
		args = append(args, status)
		n++
	}
	if dateFrom != "" {
		conds = append(conds, fmt.Sprintf("created_at >= $%d", n))
		args = append(args, dateFrom)
		n++
	}
	if dateTo != "" {
		conds = append(conds, fmt.Sprintf("created_at <= $%d", n))
		args = append(args, dateTo)
		n++
	}

	where := "WHERE " + joinConds(conds)

	var total int
	if err := r.db.QueryRow(fmt.Sprintf("SELECT COUNT(*) FROM orders %s", where), args...).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("orderRepo.List count: %w", err)
	}

	args = append(args, limit, (page-1)*limit)
	query := fmt.Sprintf(`SELECT * FROM orders %s ORDER BY created_at DESC LIMIT $%d OFFSET $%d`, where, n, n+1)
	var orders []model.Order
	if err := r.db.Select(&orders, query, args...); err != nil {
		return nil, 0, fmt.Errorf("orderRepo.List: %w", err)
	}
	return orders, total, nil
}

func (r *orderRepo) GetByID(id int) (*model.Order, []model.OrderItem, error) {
	var o model.Order
	if err := r.db.Get(&o, `SELECT * FROM orders WHERE id = $1`, id); err != nil {
		return nil, nil, fmt.Errorf("orderRepo.GetByID order: %w", err)
	}
	var items []model.OrderItem
	if err := r.db.Select(&items, `SELECT * FROM order_items WHERE order_id = $1`, id); err != nil {
		return nil, nil, fmt.Errorf("orderRepo.GetByID items: %w", err)
	}
	return &o, items, nil
}

func (r *orderRepo) UpdateStatus(id int, status string) error {
	_, err := r.db.Exec(`UPDATE orders SET status=$1, updated_at=now() WHERE id=$2`, status, id)
	if err != nil {
		return fmt.Errorf("orderRepo.UpdateStatus: %w", err)
	}
	return nil
}

func joinConds(conds []string) string {
	result := ""
	for i, c := range conds {
		if i > 0 {
			result += " AND "
		}
		result += c
	}
	return result
}
