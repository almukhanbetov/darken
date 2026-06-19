package handler

import (
	"fmt"
	"net/http"
	"path/filepath"
	"time"

	"github.com/event-rental/backend/internal/dto"
	"github.com/gin-gonic/gin"
)

type UploadHandler struct{ uploadsDir string }

func NewUploadHandler(uploadsDir string) *UploadHandler {
	return &UploadHandler{uploadsDir: uploadsDir}
}

func (h *UploadHandler) Upload(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, dto.ErrorResponse{Error: "file is required"})
		return
	}

	ext := filepath.Ext(file.Filename)
	filename := fmt.Sprintf("%d%s", time.Now().UnixNano(), ext)
	dst := filepath.Join(h.uploadsDir, filename)

	if err := c.SaveUploadedFile(file, dst); err != nil {
		c.JSON(http.StatusInternalServerError, dto.ErrorResponse{Error: "failed to save file"})
		return
	}

	c.JSON(http.StatusOK, dto.UploadResponse{URL: "/uploads/" + filename})
}
