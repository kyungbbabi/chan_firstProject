import React, {useEffect, useState} from "react";
import { Box, Button, Card, CardMedia, Chip, CircularProgress, Divider, Grid, Typography } from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import {portfolioApi} from "../api/user/portfolio";
import GitHubIcon from "@mui/icons-material/GitHub";
import LaunchIcon from "@mui/icons-material/Launch";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import FavoriteIcon from "@mui/icons-material/Favorite";
import CommentIcon from "@mui/icons-material/Comment";
// import {likeApi} from "../api/user/like";

export default function PortfolioDetail() {

  const { id: portfolioId } = useParams();
  const navigate = useNavigate();

  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // const [liked, setLiked] = useState(false);
  // const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    const fetchPortfolioDetail = async () => {

      if (!portfolioId) {
        setError("포트폴리오 id가 없습니다.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await portfolioApi.getPortfolio(portfolioId);
        console.log(response.data);
        setPortfolio(response.data);
      } catch (e) {
        console.log(e);
        setError("포트폴리오를 불러오는데 실패했습니다.");
      } finally {
          setLoading(false);
      }
    };
      fetchPortfolioDetail();
  }, [portfolioId]);

  // useEffect(() => {
    // const fetchLikeStatus = async () => {
    //   const response = await likeApi.getLikeStatus('Portfolio', id, currentUserId);
    //   setLiked(response.data.isLiked);
    //   setLikeCount(response.data.likeCount);
    // };
    // fetchLikeStatus();
  // }, [id]);

// const handleLikeClick = async () => {
//   const response = await likeApi.toggleLike('Portfolio', id, currentUserId);
//   setLiked(response.data.isLiked);
//   setLikeCount(response.data.likeCount);
// }


    // // 프로젝트 타입별 색상
  // const getProjectTypeColor = (type) => {
  //   const colors = {
  //
  //   };
  //   return colors[type] || 'default';
  // };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !portfolio) {
    return (
      <Box sx={{ mt: "5em", p: "3em", textAlign: 'center' }}>
        <Typography variant="h5" color="error" gutterBottom>
          {error || '포트폴리오를 찾을 수 없습니다.'}
        </Typography>
        <Button variant="contained" onClick={() => navigate('/portfolio')} sx={{ mt: 2 }}>
          목록으로 돌아가기
        </Button>
      </Box>
    );
  }

  return (

    <Box sx={{ marginTop:"5em", marginLeft:"3em", marginRight:"3em" }}>
      {/*헤더*/}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2}}>
        <Typography variant="h3" component="h1">{portfolio.title}</Typography>
        {/*<Chip label={portfolio.projectType} color={getProjectTypeColor(portfolio.projectType)} size="medium" /> */}
      </Box>

      <Typography variant="h6" color="text.secondary" paragraph>{portfolio.description}</Typography>

      {/* 메타 정보 */}
      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <CalendarTodayIcon fontSize="small" color="action" />
          <Typography variant="body2" color="text.secondary">
            {new Date(portfolio.createdAt).toLocaleDateString('ko-KR')}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <FavoriteIcon fontSize="small" color="action" />
          <Typography variant="body2" color="text.secondary">
            {portfolio.likeCount || 0} Likes
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <CommentIcon fontSize="small" color="action" />
          <Typography variant="body2" color="text.secondary">
            {portfolio.comments || 0} Comments
          </Typography>
        </Box>
      </Box>

      {/* 링크 버튼들 */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        {portfolio.projectUrl && (<Button variant="outlined" startIcon={<LaunchIcon />} href={portfolio.projectUrl} target="_blank" rel="noopener noreferrer">프로젝트 보기</Button>)}
        {portfolio.githubUrl && (<Button variant="outlined" startIcon={<GitHubIcon />} href={portfolio.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</Button>)}
      </Box>

      <Divider sx={{ mb: 4 }} />

      {/* 썸네일 이미지 */}
      {portfolio.thumbnailUrl && (<Card sx={{ mb: 4 }}><CardMedia component="img" image={portfolio.thumbnailUrl} alt={portfolio.title} sx={{ maxHeight: 500, objectFit: 'cover' }}/></Card>)}

      {/* 기술 스택 */}
      {portfolio.techStack && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom> 🛠️ Tech Stack </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {portfolio.techStack.split(',').map((tech, index) => ( <Chip key={index} label={tech.trim()} variant="outlined" /> ))}
            </Box>
        </Box>
      )}

      <Divider sx={{ mb: 4 }} />

      {/* 프로젝트 상세 설명 */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" gutterBottom> Project Details </Typography>
        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, color: 'text.primary' }} > {portfolio.content || '상세 설명이 없습니다.'} </Typography>
      </Box>

      {/* 본문 이미지 */}
      {portfolio.contentImages && portfolio.contentImages.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom> Project Images </Typography>
            <Grid container spacing={2}>
              {portfolio.contentImages.map((imageUrl, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card>
                    <CardMedia component="img" image={imageUrl} alt={`${portfolio.title} image ${index + 1}`} sx={{ height: 250, objectFit: 'cover' }} />
                  </Card>
                </Grid>
              ))}
            </Grid>
        </Box>
      )}

      <Divider sx={{ my: 4 }} />

      {/* 하단 버튼 */}
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <Button variant="contained" size="large" onClick={() => navigate('/portfolio')} >
            목록으로
        </Button>
      </Box>
    </Box>

  )

}