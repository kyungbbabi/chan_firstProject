package com.example.chanproject01.dto.portfolio;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PortfolioPageResponseDto {
    private List<PortfolioResponseDto> portfolios;  // 포트폴리오 목록
    private Long totalPortfolios;                   // 전체 포트폴리오 수
    private Integer currentPage;                    // 현재 페이지
    private Integer totalPages;                     // 전체 페이지 수
}
