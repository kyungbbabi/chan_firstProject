package com.example.chanproject01.dto.portfolio;

import com.example.chanproject01.entity.Portfolio;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PortfolioRequestDto {

    private String title;
    private String description;
    private String content;
    private Portfolio.ProjectType projectType;
    private String thumbnailUrl;
    private String imageUrls;
    private String author;
    private List<String> contentImageUrls;

}
