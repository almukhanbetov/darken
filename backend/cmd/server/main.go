package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/event-rental/backend/internal/config"
	"github.com/event-rental/backend/internal/handler"
	"github.com/event-rental/backend/internal/middleware"
	"github.com/event-rental/backend/internal/repository"
	"github.com/event-rental/backend/internal/service"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/golang-migrate/migrate/v4"
	_ "github.com/golang-migrate/migrate/v4/database/postgres"
	_ "github.com/golang-migrate/migrate/v4/source/file"
	"github.com/jmoiron/sqlx"
	_ "github.com/lib/pq"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config: %v", err)
	}

	db, err := sqlx.Connect("postgres", cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("db connect: %v", err)
	}
	defer db.Close()

	runMigrations(cfg.DatabaseURL)

	if err := os.MkdirAll(cfg.UploadsDir, 0755); err != nil {
		log.Fatalf("uploads dir: %v", err)
	}

	categoryRepo := repository.NewCategoryRepository(db)
	productRepo := repository.NewProductRepository(db)
	orderRepo := repository.NewOrderRepository(db)
	callbackRepo := repository.NewCallbackRepository(db)
	adminRepo := repository.NewAdminRepository(db)

	authSvc := service.NewAuthService(adminRepo, cfg.JWTSecret)
	if err := authSvc.SeedAdmin("admin", cfg.AdminSeedPassword); err != nil {
		log.Printf("warn: seed admin: %v", err)
	}

	categorySvc := service.NewCategoryService(categoryRepo)
	productSvc := service.NewProductService(productRepo)
	orderSvc := service.NewOrderService(orderRepo, productRepo)

	categoryH := handler.NewCategoryHandler(categorySvc)
	productH := handler.NewProductHandler(productSvc)
	orderH := handler.NewOrderHandler(orderSvc)
	authH := handler.NewAuthHandler(authSvc)
	callbackH := handler.NewCallbackHandler(callbackRepo)
	uploadH := handler.NewUploadHandler(cfg.UploadsDir)

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{cfg.CORSAllowedOrigin},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	r.Static("/uploads", cfg.UploadsDir)

	api := r.Group("/api/v1")
	{
		api.GET("/categories", categoryH.List)
		api.GET("/products", productH.List)
		api.GET("/products/:id", productH.GetByID)
		api.POST("/cart/validate", productH.ValidateCart)
		api.POST("/orders", orderH.Create)
		api.POST("/callbacks", callbackH.Create)

		admin := api.Group("/admin")
		admin.POST("/login", authH.Login)

		adminAuth := admin.Group("", middleware.JWTAuth(cfg.JWTSecret))
		{
			adminAuth.GET("/products", productH.List)
			adminAuth.POST("/products", productH.Create)
			adminAuth.PUT("/products/:id", productH.Update)
			adminAuth.DELETE("/products/:id", productH.Delete)

			adminAuth.GET("/categories", categoryH.List)
			adminAuth.POST("/categories", categoryH.Create)
			adminAuth.PUT("/categories/:id", categoryH.Update)
			adminAuth.DELETE("/categories/:id", categoryH.Delete)

			adminAuth.GET("/orders", orderH.List)
			adminAuth.GET("/orders/:id", orderH.GetByID)
			adminAuth.PATCH("/orders/:id/status", orderH.UpdateStatus)

			adminAuth.GET("/callbacks", callbackH.List)
			adminAuth.POST("/uploads", uploadH.Upload)
		}
	}

	srv := &http.Server{
		Addr:    ":" + cfg.Port,
		Handler: r,
	}

	go func() {
		log.Printf("server started on :%s", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("listen: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Fatalf("shutdown: %v", err)
	}
	log.Println("server stopped")
}

func runMigrations(databaseURL string) {
	m, err := migrate.New("file://migrations", databaseURL)
	if err != nil {
		log.Fatalf("migrations init: %v", err)
	}
	if err := m.Up(); err != nil && !errors.Is(err, migrate.ErrNoChange) {
		log.Fatalf("migrations up: %v", err)
	}
	log.Println("migrations applied")
}
