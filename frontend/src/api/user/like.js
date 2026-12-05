import api from "../index"

export const likeApi = {

    toggleLike: ( contentType, contentId, userId) =>
        api.post(`/api/likes/toggle?userId=${userId}`, {contentType, contentId}),

    getLikeStatus: ( contentType, contentId, userId) =>
        api.get('api/likes/status', { params: {contentType, contentId, userId} }),

};