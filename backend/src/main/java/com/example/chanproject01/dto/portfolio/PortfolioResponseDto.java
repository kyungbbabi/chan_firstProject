package com.example.chanproject01.dto.portfolio;

import com.example.chanproject01.entity.Portfolio;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PortfolioResponseDto {
    private Long id;
    private String title;
    private String description;
    private String content;
    private Portfolio.ProjectType projectType;
    private String thumbnailUrl;
    private String imageUrls;
    private String author;
    private List<String> contentImages;
    private LocalDateTime createdAt;
    private LocalDateTime updateAt;
    private Integer viewCount;
    private Integer likeCount;
}
