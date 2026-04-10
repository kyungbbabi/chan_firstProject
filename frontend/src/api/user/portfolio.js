import api from "../index";

export const portfolioApi = {

  // 목록 조회
  getPortfolios : (page = 0, size = 8) => api.get('/api/portfolio', {params: {page, size}}),

  // 단일 조회
  getPortfolio: (id) => api.get(`/api/portfolio/${id}`),

  // 생성
  createPortfolio: (data) => api.post('/api/portfolio', data),

  // 수정
  updatePortfolio: (id, data) => api.put(`/api/portfolio/${id}`, data),

  // 삭제
  deletePortfolio: (id) => api.delete(`/api/portfolio/${id}`),

  // 썸네일 이미지
  uploadThumbnail: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/api/portfolio/upload/thumbnail', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },

  // 본문 이미지
  uploadContentImages: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/api/portfolio/uplaod/content', formData, { headers : {'Content-Type': 'multipart/form-data'} });
  }

};