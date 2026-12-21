import React, {useEffect, useState} from "react";
import {Grid, Typography, Divider, Box, CircularProgress} from "@mui/material";
import {useParams} from "react-router-dom";
import {blogApi} from "../api/user/blog";
// import {likeApi} from "../api/user/like";

export default function BlogDetail() {


  const {id} = useParams();
  const [post, setPost] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await blogApi.getPost(id);
        setPost(response.data);
      } catch (e) {
        console.error(e);
        setError("글을 불러오지 못했습니다.");
      }
    };
    fetchPost();
  }, [id]);

  if(error) return <Typography color="error" sx={{mt: "5em", p: "3em"}}>{error}</Typography>;
  if(!post) return <Box sx={{mt: "5em", p: "3em", textAlign: "center"}}><CircularProgress /></Box>;

// const [liked, setLiked] = useState(false);
// const [likeCount, setLikeCount] = useState(0);
//
// useEffect(() => {
//   const fetchLikeStatus = async () => {
//     const response = await likeApi.getLikeStatus('Blog', id, currentUserId);
//     setLiked(response.data.isLiked);
//     setLikeCount(response.data.likeCount);
//   };
//   fetchLikeStatus();
// }, [id]);
//
// const handleLikeClick = async () => {
//   const response = await likeApi.toggleLike('Blog', id, currentUserId);
//   setLiked(response.data.isLiked);
//   setLikeCount(response.data.likeCount);
// }





  return (
    <Box sx={{mt: "5em", p: "3em"}}>
      <Grid container direction="column" alignItems="center" sx={{maxWidth: "50%", m: "auto"}}>
        <Grid item xs={12} sx={{mb: 3}}>
          <Typography variant="h4" textAlign="center" sx={{fontWeight: 600}}>
            {post.title}
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Typography variant="body2" textAlign="center" sx={{color: "#6c757d"}}>
            {post.date?.slice(0, 10)}
          </Typography>
        </Grid>
        <Divider sx={{width: "100%", my: 2}} />
        <Grid item xs={12}>
          <Typography paragraph sx={{lineHeight: 1.8, whiteSpace: "pre-line"}}>
            {post.content}
          </Typography>
        </Grid>
        {post.contentImages?.map((url) => (
            <Grid item xs={12} key={url} sx={{mb: 2}}>
              <img src={url} alt={post.title} style={{width: "100%", borderRadius: "8px"}} />
            </Grid>
        ))}
      </Grid>    
    </Box>
  );

};
