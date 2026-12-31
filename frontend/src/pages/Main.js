import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, CardMedia, Grid, Tab, Tabs, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { blogApi } from "../api/user/blog";
import { portfolioApi } from "../api/user/portfolio";

export default function Main() {

  const navigate = useNavigate();

  const [tabValue, setTabValue] = useState(0);
  const [blogPosts, setBlogPosts] = useState([]);
  const [portfolios, setPortfolios] = useState([]);

  const itemsPerPage = 8;

  useEffect(() => {
    const getBlogPosts = async () => {
      try {
        const response = await blogApi.getPosts({ page: 0, size: itemsPerPage });
        setBlogPosts(response.data.posts);
      } catch (e) {
        setBlogPosts([]);
      }
    };

    const fetchPortfolios = async () => {
      try {
        const response = await portfolioApi.getPortfolios(0, itemsPerPage);
        setPortfolios(response.data.portfolios || []);
      } catch (e) {
        setPortfolios([]);
      }
    };

    getBlogPosts();
    fetchPortfolios();
  }, []);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleBlogClick = (blogId) => {
    navigate(`/blogdetail/${blogId}`);
  };

  const handlePortfolioClick = (portfolioId) => {
    navigate(`/portfoliodetail/${portfolioId}`);
  };



  return(
    <Box sx={{ marginTop:"5em", marginLeft:"3em", marginRight:"3em" }}>
      <Box sx={{ margin: "0 auto" }}>
        <Tabs value={tabValue} onChange={handleTabChange} sx={{ mb: 4 }}>
          <Tab label="전체" />
          <Tab label="블로그" /> {/*인기글만*/}
          <Tab label="포트폴리오" /> {/*인기글만*/}
        </Tabs>
        {tabValue === 0 && (
          <Box>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="h5" sx={{ mb: 3, pl: 2 }}>블로그</Typography>
              </Grid>
              <Grid container item spacing={3} sx={{ mb: 5 }}>
                {blogPosts.map((blog) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={blog.id}>
                    <Card sx={{ display: 'flex', flexDirection: 'column', cursor: 'pointer' }} onClick={() => handleBlogClick(blog.id)}>
                      <CardMedia component="img" sx={{ objectFit: 'cover' }}  image={blog.thumbnailUrl}  alt={blog.title}  />
                      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h6" gutterBottom>
                          {blog.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary"
                          sx={{ overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', flex: 1 }} >
                          {blog.summary}
                        </Typography>
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            {blog.date?.slice(0, 10)} · 좋아요 {blog.likes} · 댓글 {blog.comments}
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
              <Grid item xs={12}>
                <Typography variant="h5" sx={{ mb: 3, pl: 2 }}>포트폴리오</Typography>
              </Grid>
              <Grid container item spacing={3}>
                {portfolios.map((portfolio) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={portfolio.id}>
                    <Card sx={{ display: 'flex', flexDirection: 'column', cursor: 'pointer' }}  onClick={() => handlePortfolioClick(portfolio.id)}>
                      <CardMedia component="img"  sx={{ objectFit: 'cover' }} image={portfolio.thumbnailUrl}  alt={portfolio.title}  />
                      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h6" gutterBottom>
                          {portfolio.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary"
                          sx={{ overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', flex: 1 }}>
                          {portfolio.description}
                        </Typography>
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(portfolio.createdAt).toLocaleDateString('ko-KR')}
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Box>
        )}
        {tabValue === 1 && (
          <Box>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="h5" sx={{ mb: 3, pl: 2 }}>블로그</Typography>
              </Grid>
              <Grid container item spacing={3} sx={{ mb: 5 }}>
                {blogPosts.map((blog) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={blog.id}>
                    <Card sx={{ display: 'flex', flexDirection: 'column', cursor: 'pointer' }} onClick={() => handleBlogClick(blog.id)}>
                      <CardMedia component="img" sx={{ objectFit: 'cover' }}  image={blog.thumbnailUrl}  alt={blog.title}  />
                      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h6" gutterBottom>
                          {blog.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary"
                          sx={{ overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', flex: 1 }} >
                          {blog.summary}
                        </Typography>
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            {blog.date?.slice(0, 10)} · 좋아요 {blog.likes} · 댓글 {blog.comments}
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Box>
        )}
        {tabValue === 2 && (
          <Box>
            <Grid item xs={12}>
              <Typography variant="h5" sx={{ mb: 3, pl: 2 }}>포트폴리오</Typography>
            </Grid>
            <Grid container item spacing={3}>
              {portfolios.map((portfolio) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={portfolio.id}>
                  <Card sx={{ display: 'flex', flexDirection: 'column', cursor: 'pointer' }}  onClick={() => handlePortfolioClick(portfolio.id)}>
                    <CardMedia component="img"  sx={{ objectFit: 'cover' }} image={portfolio.thumbnailUrl}  alt={portfolio.title}  />
                    <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="h6" gutterBottom>
                        {portfolio.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary"
                        sx={{ overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', flex: 1 }}>
                        {portfolio.description}
                      </Typography>
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(portfolio.createdAt).toLocaleDateString('ko-KR')}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>  
        )}
      </Box>        
    </Box>
  );

}