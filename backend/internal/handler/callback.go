package handler

import (
	"net/http"

	"github.com/event-rental/backend/internal/dto"
	"github.com/event-rental/backend/internal/repository"
	"github.com/gin-gonic/gin"
)

type CallbackHandler struct{ repo repository.CallbackRepository }

func NewCallbackHandler(repo repository.CallbackRepository) *CallbackHandler {
	return &CallbackHandler{repo: repo}
}

func (h *CallbackHandler) Create(c *gin.Context) {
	var req dto.CreateCallbackRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, dto.ErrorResponse{Error: err.Error()})
		return
	}
	cb, err := h.repo.Create(req.Name, req.Phone)
	if err != nil {
		c.JSON(http.StatusInternalServerError, dto.ErrorResponse{Error: err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"id": cb.ID, "message": "callback request received"})
}

func (h *CallbackHandler) List(c *gin.Context) {
	cbs, err := h.repo.List()
	if err != nil {
		c.JSON(http.StatusInternalServerError, dto.ErrorResponse{Error: err.Error()})
		return
	}
	c.JSON(http.StatusOK, cbs)
}
