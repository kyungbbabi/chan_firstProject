import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, CardMedia, Grid, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import Pagination from "../component/Pagination";
import { portfolioApi } from "../api/user/portfolio";

export default function Portfolio(){

  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);

  // 페이지당 표시할 아이템 수
  const itemsPerPage = 8;

  useEffect(() => {

    const fetchPortfolios = async () => {

      try {
        setLoading(true);
        const response = await portfolioApi.getPortfolios(currentPage - 1, itemsPerPage);  // 백엔드 페이지는 0부터 시작하므로 currentPage - 1
        console.log(response.data);

        setPortfolios(response.data.portfolios || [] )
        setTotalPage(response.data.totalPages || 1);
      } catch (e) {
        console.log(e);
        setPortfolios([]);
      } finally {
        setLoading(false);
      }

    };
    fetchPortfolios();

  }, [currentPage]);

  const handleClickPortfolioDetail = (portfolioId) => {
    navigate(`/portfoliodetail/${portfolioId}`);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // // 프로젝트 타입별 색상 매핑
  // const getProjectTypeColor = (type) => {
  //   const colors = {
  //     WEB: 'primary',
  //     MOBILE: 'secondary',
  //     BACKEND: 'success',
  //     FULLSTACK: 'warning',
  //     AI: 'info',
  //     GAME: 'error',
  //     OTHER: 'default'
  //   };
  //   return colors[type] || 'default';
  // };

  if (loading) {
    return (
      <Box sx={{ mt: "5em", textAlign: "center" }}>
        <Typography>Loading...</Typography>
      </Box>
    )
  }

 return(
  <Box sx={{ mt:"5em", ml:"3em", mr:"3em" }}>
    <Typography variant="h4" gutterBottom>
      Portfolio
    </Typography>
      {portfolios.length === 0 ? (
        <Box sx={{ textAlign: "center", mt: 5 }}>
          <Typography>프로젝트를 추가하세요.</Typography>
        </Box>
        ) : (
          <Box sx={{ m: "0 auto"}}>
            <Grid container spacing={3}>
              {portfolios.map((portfolio) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={portfolio.id}>
                  <Card sx={{ height: '100%', cursor: 'pointer', display: 'flex', flexDirection: 'column', '&:hover': { boxShadow: 6, transform: 'translateY(-4px)', transition: 'all 0.3s'} }} onClick={() => handleClickPortfolioDetail(portfolio.id)}>
                    {portfolio.thumbnailUrl && (
                        <CardMedia component="img" height="200" image={portfolio.thumbnailUrl} alt={portfolio.title} sx={{ objectFit: 'cover' }}/>
                    )}
                    <CardContent sx={{ flexGrow: 1 }}>
                      {/*<Box sx={{ mb: 1 }}>*/}
                        {/*<Chip label={portfolio.projectType} color={getProjectTypeColor(portfolio.projectType) } size="small"/>*/}
                      {/*</Box>*/}
                      <Typography variant="h6" gutterBottom noWrap>
                        {portfolio.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }} >
                        {portfolio.description}
                      </Typography>
                    </CardContent>
                    <Box sx={{ p: 2, mt: 'auto' }}>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {new Date(portfolio.createdAt).toLocaleDateString('ko-KR')}
                      </Typography>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
              <Pagination currentPage={currentPage} totalPage={totalPage} onPageChange={handlePageChange} />
          </Box>
        )
      }
  </Box>
 );
} 