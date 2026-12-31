import React, { useContext, useState } from "react";
import { Box, Button, Card, CardMedia, CircularProgress, Paper, TextField, Typography, Tabs, Tab, Select, MenuItem, FormControl, InputLabel, Chip } from "@mui/material";
import { CloudUpload as CloudUploadIcon } from '@mui/icons-material';
import DeleteIcon from "@mui/icons-material/Delete";
import { store } from "../store/store";
import { blogApi } from "../api/user/blog";
import { portfolioApi } from "../api/user/portfolio";
import { useNavigate } from "react-router-dom";

const PostWrite = () => {

  const [state, dispatch] = useContext(store);
  const navigate = useNavigate();

  // 타입(블로그, 포트폴리오)
  const [postType, setPostType] = useState("");

  // 공통
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [thumbnailImage, setThumbnailImage] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [contentImages, setContentImages] = useState([]);
  const [contentImageUrls, setContentImageUrls] = useState([]);

  // 블로그
  const [summary, setSummary] = useState("");
  const [author, setAuthor] = useState(state.user?.name || "");

  // 포트폴리오
  const [description, setDescription] = useState("");
  const [projectType, setProjectType] = useState("");
  const [projectUrl, setProjectUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");

  // 업로드 상태
  const [thumbnailUploading, setThumbnailUploading] = useState(false);
  const [contentUploading, setContentUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // 텝 변경
  const handleTabChange = (event, newValue) => {
    setPostType(newValue);
  };

  // 썸네일 선택
  const handleThumbnailChange = (e) => {
    const selectedImage = e.target.files[0];
    if (selectedImage) {
      if (!selectedImage.type.startsWith("image/")) {
        setError('이미지 파일만 선택 가능합니다.');
        return;
      }
    }

    setThumbnailImage(selectedImage);
    setError("");

    const reader = new FileReader();
    reader.onloadend = () => {
      setThumbnailPreview(reader.result);
    };
    reader.readAsDataURL(selectedImage);
  };

  // 썸네일 업로드
  const uploadThumbnail = async () => {
    if (!thumbnailImage) return "";
    if (thumbnailUrl) return thumbnailUrl;
    setThumbnailUploading(true);
    setError('');

    try {
      const apiEndPoint = postType === 'blog' ? blogApi : portfolioApi;
      const response = await apiEndPoint.uploadThumbnail(thumbnailImage);
      setThumbnailUrl(response.data.imageUrl);
      return response.data.imageUrl;
    } catch (e) {
      console.error(e);
      setError("썸네일 업로드 실패");
    } finally {
      setThumbnailUploading(false);
    }
  };

  // 본문 이미지 선택
  const handleContentImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter(file => {
      if (!file.type.startsWith("image/")) {
        setError("이미지 파일만 선택 가능합니다.");
        return false;
      }
      return true;
    });
    setContentImages(prev => [...prev, ...validFiles]);
    setError('');
  };

  // 본문 이미지 업로드
  const uploadContentImages = async () => {
    if (contentImages.length === 0) return [];
    setContentUploading(true);
    const uploadUrls = [];

    try {
      const apiEndPoint = postType === 'blog' ? blogApi : portfolioApi;
      for (const image of contentImages) {
        const response = await apiEndPoint.uploadContentImage(image);
        uploadUrls.push(response.data.imageUrl);
      }
      setContentImageUrls(uploadUrls);
      return uploadUrls;
    } catch (e) {
      console.error(e);
      setError("본문 이미지 업로드 실패");
      return [];
    } finally {
      setContentUploading(false);
    }
  };

  // 썸네일 제거
  const removeThumbnail = () => {
    setThumbnailImage(null);
    setThumbnailPreview(null);
    setThumbnailUrl("");
  };

  // 본문 이미지 제거
  const removeContentImage = (index) => {
    setContentImages(prev => prev.filter((_, i) => i !== index));
  };

  // 폼 제출
  const handlePostSubmit = async () => {
    // 유효성 검사
    if (!title.trim()) {
      setError('제목을 입력해주세요.');
      return;
    }
    if (!content.trim()) {
      setError('본문을 입력해주세요.');
      return;
    }
    if (postType === 'portfolio' && !description.trim()) {
      setError('프로젝트 설명을 입력해주세요.');
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      // 1. 썸네일 업로드 (아직 안 했으면)
      const uploadedThumbnailUrl = await uploadThumbnail();

      // 2. 본문 이미지 업로드
      const uploadedContentUrls = await uploadContentImages();

      // 3. 데이터 준비 및 제출
      if (postType === 'blog') {
        const blogData = {
          title: title.trim(),
          summary: summary.trim() || content.trim().substring(0, 100) + '...',
          content: content.trim(),
          author: author || 'Anonymous',
          thumbnailUrl: uploadedThumbnailUrl,
          contentImageUrls: uploadedContentUrls
        };

        await blogApi.createPost(blogData);
        setSuccess('블로그 글이 성공적으로 작성되었습니다!');
        setTimeout(() => navigate('/blog'), 2000);

      } else {
        const portfolioData = {
          title: title.trim(),
          description: description.trim(),
          content: content.trim(),
          projectType: projectType,
          thumbnailUrl: uploadedThumbnailUrl,
          projectUrl: projectUrl.trim(),
          githubUrl: githubUrl.trim(),
          contentImageUrls: uploadedContentUrls
        };

        await portfolioApi.createPortfolio(portfolioData);
        setSuccess('포트폴리오가 성공적으로 작성되었습니다!');
        setTimeout(() => navigate('/portfolio'), 2000);
      }

      // 폼 초기화
      resetForm();

    } catch (e) {
      console.error('제출 실패:', e);
      setError('작성 중 오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  // 폼 초기화
  const resetForm = () => {
    setTitle('');
    setContent('');
    setSummary('');
    setDescription('');
    setProjectUrl('');
    setGithubUrl('');
    setThumbnailImage(null);
    setThumbnailPreview(null);
    setThumbnailUrl('');
    setContentImages([]);
    setContentImageUrls([]);
  };


  return (
    <Box sx={{ padding: "5em", maxWidth: "1000px", margin: "0 auto" }}>
      <Paper elevation={3} style={{ padding: '3em' }}>
        <Typography variant="h4" sx={{ mb: 3 }}> 새 글 작성</Typography>

        {/* 탭: Blog / Portfolio */}
        <Tabs value={postType} onChange={handleTabChange} sx={{ mb: 3 }}>
          <Tab label="Blog" value="blog" />
          <Tab label="Portfolio" value="portfolio" />
        </Tabs>

        {/* 공통 필드: 제목 */}
        <TextField
          label="제목"
          variant="outlined"
          fullWidth value={title}
          onChange={(e) => setTitle(e.target.value)}
          margin="normal"
          required />

        {/* Blog 전용: Summary, Author */}
        {postType === 'blog' && (
          <>
            <TextField
              label="요약"
              variant="outlined"
              fullWidth
              multiline
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              margin="normal"
              helperText="입력하지 않으면 본문 앞부분이 사용됩니다."
            />
            <TextField
              label="작성자"
              variant="outlined"
              fullWidth
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              margin="normal"
            />
          </>
        )}

        {/* Portfolio 전용: Description, ProjectType, TechStack, URLs */}
        {postType === 'portfolio' && (
          <>
            <TextField
              label="프로젝트 설명"
              variant="outlined"
              fullWidth
              multiline
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              margin="normal"
              required
              helperText="프로젝트를 간단히 요약해주세요."
            />

            <FormControl fullWidth margin="normal">
              <InputLabel>프로젝트 타입</InputLabel>
              <Select
                value={projectType}
                label="프로젝트 타입"
                onChange={(e) => setProjectType(e.target.value)}
              >
                {/*<MenuItem value="WEB"> Web </MenuItem>*/}
                {/*<MenuItem value="MOBILE"> Mobile </MenuItem>*/}
                {/*<MenuItem value="BACKEND"> Backend </MenuItem>*/}
                {/*<MenuItem value="FULLSTACK"> Full-stack</MenuItem>*/}
                {/*<MenuItem value="AI"> AI/ML </MenuItem>*/}
                {/*<MenuItem value="GAME"> Game </MenuItem>*/}
                {/*<MenuItem value="OTHER"> Other </MenuItem>*/}
              </Select>
            </FormControl>

            <TextField
              label="프로젝트 URL (선택사항)"
              variant="outlined"
              fullWidth
              value={projectUrl}
              onChange={(e) => setProjectUrl(e.target.value)}
              margin="normal"
              placeholder="https://myproject.com"
            />

            <TextField
              label="GitHub URL (선택사항)"
              variant="outlined"
              fullWidth
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              margin="normal"
              placeholder="https://github.com/username/repo"
            />
          </>
        )}

        {/* 공통 필드: 본문 */}
        <TextField
          label="본문"
          variant="outlined"
          fullWidth
          multiline
          rows={15}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          margin="normal"
          required
        />

        {/* 썸네일 이미지 */}
        <Box sx={{ mt: 3, mb: 2 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            썸네일 이미지
          </Typography>
          {thumbnailPreview && (
            <Card sx={{ maxWidth: 300, mb: 2, position: 'relative' }}>
              <CardMedia component="img" height="200" image={thumbnailPreview} alt="썸네일 미리보기" />
              <Button
              startIcon={<DeleteIcon />}
              onClick={removeThumbnail}
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                bgcolor: 'rgba(255,255,255,0.9)'
              }}
              size="small"
              >
                삭제
              </Button>
            </Card>
          )}
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Button
              variant="outlined"
              component="label"
              startIcon={<CloudUploadIcon />}
              disabled={thumbnailUploading}
            >
              썸네일 선택
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={handleThumbnailChange}
              />
            </Button>
            {thumbnailImage && !thumbnailUrl && (
              <Button
                variant="contained"
                onClick={uploadThumbnail}
                disabled={thumbnailUploading}
                startIcon={ thumbnailUploading ? <CircularProgress size={20} /> : null }
              >
                {thumbnailUploading ? '업로드 중...' : '썸네일 업로드'}
              </Button>
            )}
            {thumbnailUrl && (
              <Typography variant="body2" color="success.main"> 썸네일 업로드 완료 </Typography>
            )}
          </Box>
        </Box>

        {/* 본문 이미지 */}
        <Box sx={{ mt: 3, mb: 2 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            본문 이미지
          </Typography>

          {contentImages.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
              {contentImages.map((image, index) => (
                <Card key={index} sx={{ width: 200, position: 'relative' }}>
                  <CardMedia component="img" height="150" image={URL.createObjectURL(image)} alt={`본문 이미지 ${index + 1}`} />
                  <Button
                    startIcon={<DeleteIcon />}
                    onClick={() => removeContentImage(index)}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      bgcolor: 'rgba(255,255,255,0.9)'
                    }}
                    size="small"
                  >
                    삭제
                  </Button>
                </Card>
              ))}
            </Box>
          )}

          <Button variant="outlined" component="label" startIcon={<CloudUploadIcon />} disabled={contentUploading}>
            본문 이미지 선택 (다중 선택 가능) < input type="file" accept="image/*" multiple hidden onChange={handleContentImageChange} />
          </Button>
        </Box>

        {/* 에러/성공 메시지 */}
        {error && (
          <Typography color="error" sx={{ mt: 2 }}> {error} </Typography>
        )}
        {success && (
          <Typography color="success.main" sx={{ mt: 2 }}> {success} </Typography>
        )}

        {/* 제출 버튼 */}
        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button variant="outlined" size="large" onClick={resetForm} disabled={submitting}> 초기화 </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handlePostSubmit}
            disabled={submitting || thumbnailUploading || contentUploading}
            startIcon={submitting ? <CircularProgress size={20} /> : null}
            size="large"
          >
            {submitting
              ? '작성 중...'
              : postType === 'blog'
                ? '블로그 작성 완료'
                : '포트폴리오 작성 완료'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};


export default PostWrite;